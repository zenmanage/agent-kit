import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ampSkill, build, claudePlugin, readSource, root } from '../scripts/build.mjs';

const files = build();
const url = JSON.parse(files.get(`${claudePlugin}/.mcp.json`)).mcpServers.zenmanage.url;
const read = (...path) => readFileSync(join(root, ...path), 'utf8');
const ampReadme = read('amp', 'README.md');
const readme = read('README.md');
const rootAmp = readme.slice(readme.indexOf('### Amp'), readme.indexOf('### Other tools'));
const jsonBlocks = (markdown) => [...markdown.matchAll(/```json\n([\s\S]*?)```/g)].map((match) => JSON.parse(match[1]));
const skillMcp = `${ampSkill}/zenmanage/mcp.json`;

test("the skill's mcp.json is a map of one hosted server with a url and no header, so people sign in", () => {
  const mcp = JSON.parse(files.get(skillMcp));
  assert.deepEqual(Object.keys(mcp), ['zenmanage']);
  assert.equal(mcp.zenmanage.url, url);
  // Amp reads a skill's mcp.json as a bare map. A wrapper would hide the server from it.
  assert.equal(mcp.mcpServers, undefined);
  assert.doesNotMatch(JSON.stringify(mcp), /headers|mgt_|pat_|"type"/);
  assert.ok(readSource('essentials.md').includes(`\`${url}\``));
});

test('the skill folder is named like the skill, which Amp requires, and holds the same guidance as every other copy', () => {
  assert.ok(files.get(`${ampSkill}/zenmanage/SKILL.md`));
  assert.match(files.get(`${ampSkill}/zenmanage/SKILL.md`), /^---\nname: zenmanage\n/);
  for (const path of ['SKILL.md', 'references/concepts.md', 'references/workflows.md']) {
    assert.equal(files.get(`${ampSkill}/zenmanage/${path}`), files.get(`skill/zenmanage/${path}`), path);
  }
  for (const path of ['SKILL.md', 'mcp.json']) {
    assert.ok(existsSync(join(root, 'dist', ampSkill, 'zenmanage', path)), path);
  }
});

test('the source and the built mcp.json are the same file, so the readme and the build cannot drift', () => {
  assert.equal(files.get(skillMcp), read('amp', 'mcp.json'));
});

test('the settings entry connects to the same server, in the key Amp reads', () => {
  const remote = { 'amp.mcpServers': { zenmanage: { url } } };
  assert.deepEqual(jsonBlocks(ampReadme)[0], remote);
  assert.match(ampReadme, new RegExp(`amp mcp add zenmanage ${url.replaceAll('.', '\\.')}`));
  assert.match(rootAmp, new RegExp(`amp mcp add zenmanage ${url.replaceAll('.', '\\.')}`));
});

test('the token entry reads the token from the environment and sends the header the server reads', () => {
  const token = jsonBlocks(ampReadme).find((block) => block['amp.mcpServers']?.zenmanage?.headers);
  assert.deepEqual(token['amp.mcpServers'].zenmanage.headers, { Authorization: 'Bearer ${ZENMANAGE_TOKEN}' });
  assert.equal(token['amp.mcpServers'].zenmanage.url, url);
  assert.doesNotMatch(ampReadme, /mgt_[a-z0-9]{8,}/);
});

test('the sign-in names the loopback address Amp uses, which the API accepts', () => {
  assert.match(ampReadme, /`http:\/\/localhost:8976\/oauth\/callback`/);
  assert.match(ampReadme, /amp mcp oauth login zenmanage --server-url/);
});

test('both readmes tell people to copy the built folder into a folder Amp reads', () => {
  for (const text of [ampReadme, rootAmp]) {
    assert.ok(text.includes('dist/amp-skill/zenmanage'));
    assert.ok(text.includes('~/.config/agents/skills'));
    assert.ok(text.includes('.agents/skills'));
  }
});

test('the readme says what was not tried, so nobody takes the setup for tested', () => {
  assert.match(ampReadme, /## Not tried/);
  assert.match(ampReadme, /Amp wasn't installed/);
});

test('no folder in the repository is read as configuration by Amp', () => {
  // Contributors open this repository in Amp, which reads these as instructions and skills.
  for (const path of ['AGENTS.md', 'AGENT.md', 'CLAUDE.md', '.agents/skills', '.amp', '.claude/skills', '.claude/rules']) {
    assert.equal(existsSync(join(root, path)), false, path);
  }
});
