import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { build, claudePlugin, readSource, root } from '../scripts/build.mjs';

const files = build();
const url = JSON.parse(files.get(`${claudePlugin}/.mcp.json`)).mcpServers.zenmanage.url;
const read = (...path) => readFileSync(join(root, ...path), 'utf8');
const clineReadme = read('cline', 'README.md');
const clineInstall = read('cline', 'llms-install.md');
const kiloReadme = read('kilo', 'README.md');
const entry = read('kilo', 'MCP.yaml');
const readme = read('README.md');
const rootCline = readme.slice(readme.indexOf('### Cline'), readme.indexOf('### Kilo Code'));
const rootKilo = readme.slice(readme.indexOf('### Kilo Code'), readme.indexOf('### Other tools'));
const jsonBlocks = (markdown) => [...markdown.matchAll(/```json\n([\s\S]*?)```/g)].map((match) => JSON.parse(match[1]));

test('Cline connects to the same server as the Claude plugin and the guidance, over Streamable HTTP', () => {
  const remote = { mcpServers: { zenmanage: { type: 'streamableHttp', url } } };
  // Without a type, Cline falls back to SSE, which the server doesn't speak.
  assert.deepEqual(jsonBlocks(clineReadme)[0], remote);
  assert.deepEqual(jsonBlocks(clineInstall)[0], remote);
  assert.ok(readSource('essentials.md').includes(`\`${url}\``));
  for (const text of [clineReadme, clineInstall, rootCline]) assert.ok(text.includes(url));
});

test('the Cline CLI command is the same everywhere, and uses the transport the config needs', () => {
  const command = `cline mcp add zenmanage ${url} --transport http --yes`;
  for (const text of [clineReadme, clineInstall, rootCline]) assert.ok(text.includes(command), text.slice(0, 40));
});

test('an agent following llms-install.md is told to sign in, not to hold a token', () => {
  assert.ok(!jsonBlocks(clineInstall).some((block) => JSON.stringify(block).includes('headers')));
  assert.match(clineInstall, /Don't add a `headers` field/);
  assert.match(clineInstall, /\*\*Authenticate\*\*/);
  assert.doesNotMatch(clineInstall, /mgt_|pat_/);
});

test('the Cline token entry sends the header the server reads, with a placeholder for the token', () => {
  const token = jsonBlocks(clineReadme)[1];
  assert.deepEqual(Object.keys(token.mcpServers.zenmanage.headers), ['Authorization']);
  assert.match(token.mcpServers.zenmanage.headers.Authorization, /^Bearer mgt_your_token_here$/);
});

test('the skill that both tools are told to copy is built, and is named like its folder', () => {
  const skill = files.get('skill/zenmanage/SKILL.md');
  assert.ok(skill, 'dist/skill/zenmanage/SKILL.md is built');
  assert.match(skill, /^[\s\S]*?name: zenmanage\n/);
  assert.ok(existsSync(join(root, 'dist', 'skill', 'zenmanage', 'SKILL.md')));
  for (const text of [clineReadme, clineInstall, rootCline]) assert.ok(text.includes('dist/skill/zenmanage'));
  assert.ok(clineInstall.includes('~/.cline/skills/zenmanage'));
  assert.ok(clineReadme.includes('~/.cline/skills'));
  for (const text of [kiloReadme, rootKilo]) assert.ok(text.includes('dist/skill/zenmanage') && text.includes('~/.kilo/skills'));
});

test('Kilo Code connects to the same server as a remote entry with no header, so people sign in', () => {
  assert.deepEqual(jsonBlocks(kiloReadme)[0], { mcp: { zenmanage: { type: 'remote', url } } });
  assert.deepEqual(jsonBlocks(rootKilo)[0], { mcp: { zenmanage: { type: 'remote', url } } });
  assert.ok(kiloReadme.includes('kilo mcp auth zenmanage') && rootKilo.includes('kilo mcp auth zenmanage'));
});

test('the Kilo approvals ask about everything first and then allow only the read-only tools', () => {
  const { permission } = jsonBlocks(kiloReadme)[1];
  // Kilo takes the last matching rule, so the broad rule has to come first.
  const rules = Object.entries(permission);
  assert.deepEqual(rules[0], ['zenmanage_*', 'ask']);
  assert.ok(rules.slice(1).every(([, action]) => action === 'allow'));
  const tools = Object.values(JSON.parse(read('guidance', 'tools.json'))).flat();
  const names = tools.map((tool) => (typeof tool === 'string' ? tool : tool.name));
  for (const [pattern] of rules.slice(1)) {
    const matched = names.filter((name) => new RegExp(`^${pattern.replace('zenmanage_', '').replace('*', '.*')}$`).test(name));
    assert.ok(matched.length > 0, `${pattern} matches a tool`);
    assert.ok(matched.every((name) => /^(list_|get_|evaluate_)/.test(name)), `${pattern} allows only reads`);
  }
});

test('the Kilo token entry is for the global file and reads the token from the environment', () => {
  const token = jsonBlocks(kiloReadme)[2];
  assert.deepEqual(token.mcp.zenmanage.headers, { Authorization: 'Bearer {env:ZENMANAGE_TOKEN}' });
  // Kilo ignores {env:...} in a project's kilo.json, which would drop the server without an error.
  assert.match(kiloReadme, /~\/\.config\/kilo\/kilo\.json/);
  assert.match(kiloReadme, /ignores `\{env:\.\.\.\}` in a project's `kilo\.json`/);
});

test('the marketplace entry is one hosted server and the skill, with no secret or parameter', () => {
  const field = (name) => entry.match(new RegExp(`^${name}: (.+)$`, 'm'))?.[1];
  assert.equal(field('id'), 'zenmanage');
  assert.match(field('id'), /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.equal(field('category'), 'development');
  assert.equal(field('url'), 'https://github.com/zenmanage/agent-kit');
  assert.match(entry, /^skills:\n {2}- zenmanage\n/m);
  const content = entry.match(/content: \|\n([\s\S]*?)\n?$/)[1].replace(/^ {6}/gm, '');
  assert.deepEqual(JSON.parse(content), { type: 'streamable-http', url });
  assert.doesNotMatch(entry, /^parameters:|\{\{|mgt_|pat_/m);
  assert.doesNotMatch(entry, /^tags:/m, 'the marketplace derives tags from the category');
});

test('Roo Code is named as shut down, and nothing is packaged for it', () => {
  for (const text of [readme, clineReadme, kiloReadme]) assert.match(text, /Roo Code was shut down on 15 May 2026/);
  for (const path of ['roo', '.roo', '.roomodes']) assert.equal(existsSync(join(root, path)), false, path);
});

test('no folder in the repository is read as configuration by Cline or Kilo', () => {
  // Contributors open this repository in those tools, and the root is also read by others.
  for (const path of ['.cline', '.clinerules', '.kilo', '.kilocode', 'kilo.json', 'kilo.jsonc', 'cline_mcp_settings.json']) {
    assert.equal(existsSync(join(root, path)), false, path);
  }
});
