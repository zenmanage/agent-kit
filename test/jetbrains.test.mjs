import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { build, claudePlugin, readSource, root } from '../scripts/build.mjs';

const files = build();
const url = JSON.parse(files.get(`${claudePlugin}/.mcp.json`)).mcpServers.zenmanage.url;
const read = (...path) => readFileSync(join(root, ...path), 'utf8');
const jetbrainsReadme = read('jetbrains', 'README.md');
const entry = JSON.parse(read('jetbrains', 'mcp.json'));
const readme = read('README.md');
const rootJetbrains = readme.slice(readme.indexOf('### JetBrains AI Assistant and Junie'), readme.indexOf('### Other tools'));
const jsonBlocks = (markdown) => [...markdown.matchAll(/```json\n([\s\S]*?)```/g)].map((match) => JSON.parse(match[1]));
const tools = JSON.parse(read('guidance', 'tools.json'));
const reads = tools.read.map((tool) => (typeof tool === 'string' ? tool : tool.name));

test('Junie and AI Assistant connect to the same server with a url and no header, so people sign in', () => {
  const remote = { mcpServers: { zenmanage: { url } } };
  assert.deepEqual(entry, remote);
  assert.deepEqual(jsonBlocks(jetbrainsReadme)[0], remote, 'the Junie entry');
  assert.deepEqual(jsonBlocks(jetbrainsReadme)[1], remote, 'the AI Assistant entry');
  assert.deepEqual(jsonBlocks(rootJetbrains)[0], remote);
  assert.ok(readSource('essentials.md').includes(`\`${url}\``));
});

test('the entry names no transport type, because JetBrains says to leave it out for a hosted server', () => {
  assert.equal(JSON.stringify(entry).includes('"type"'), false);
  for (const block of jsonBlocks(jetbrainsReadme)) {
    assert.equal(JSON.stringify(block).includes('"type"'), false);
  }
});

test('the token entry sends the header the server reads, with a placeholder for the token', () => {
  const token = jsonBlocks(jetbrainsReadme).find((block) => block.mcpServers?.zenmanage?.headers);
  assert.deepEqual(token.mcpServers.zenmanage.headers, { Authorization: 'Bearer mgt_your_token_here' });
  assert.equal(token.mcpServers.zenmanage.url, url);
  assert.doesNotMatch(JSON.stringify(entry), /mgt_|pat_|headers/);
});

test('the sign-in names the loopback address Junie uses, which the API accepts, and the Authorize steps', () => {
  assert.match(jetbrainsReadme, /`http:\/\/localhost` and a port in 62345–62364/);
  assert.match(jetbrainsReadme, /\*\*Authorization required\*\*/);
  assert.match(jetbrainsReadme, /choose \*\*Authorize\*\*/);
  assert.match(jetbrainsReadme, /`\/mcp authorize zenmanage`/);
  assert.match(rootJetbrains, /`\/mcp authorize zenmanage`/);
});

test('the allowlist allows the read-only tools, and only those, and leaves the default at ask', () => {
  const { rules, defaultBehavior } = jsonBlocks(jetbrainsReadme).find((block) => block.rules?.mcpTools);
  assert.equal(defaultBehavior, 'ask');
  const allowed = rules.mcpTools.rules;
  assert.deepEqual(
    allowed.map((rule) => rule.prefix),
    reads.map((name) => `zenmanage:${name}`),
  );
  assert.ok(allowed.every((rule) => rule.action === 'allow'));
  // A bare `zenmanage:` prefix would allow publishing and deleting too.
  assert.ok(allowed.every((rule) => rule.prefix !== 'zenmanage:'));
  const named = jetbrainsReadme.match(/\(([^)]*`list_projects`[^)]*)\)/)[1].match(/`([a-z_]+)`/g).map((name) => name.slice(1, -1));
  assert.deepEqual(named, reads);
});

test('the skill the readmes tell people to copy is built, and is named like its folder', () => {
  assert.ok(files.get('skill/zenmanage/SKILL.md'));
  assert.ok(existsSync(join(root, 'dist', 'skill', 'zenmanage', 'SKILL.md')));
  for (const text of [jetbrainsReadme, rootJetbrains]) {
    assert.ok(text.includes('dist/skill/zenmanage'));
    assert.ok(text.includes('~/.agents/skills'));
  }
});

test('the readme says why there is no Marketplace plugin, and what was not tried', () => {
  assert.match(jetbrainsReadme, /there's no JetBrains Marketplace plugin to install/);
  assert.match(rootJetbrains, /no Marketplace plugin/);
  assert.match(jetbrainsReadme, /## Not tried/);
  assert.match(jetbrainsReadme, /doesn't say whether AI Assistant signs you in/);
});

test('no folder in the repository is read as configuration by Junie or AI Assistant', () => {
  // Contributors open this repository in a JetBrains IDE, which reads these as guidelines, skills and servers.
  for (const path of ['.junie', '.jetbrains', '.agents/skills', 'AGENTS.md', 'AGENT.md', 'CLAUDE.md']) {
    assert.equal(existsSync(join(root, path)), false, path);
  }
});
