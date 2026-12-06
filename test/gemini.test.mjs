import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { build, buildRootSkills, claudePlugin, readSource, root, rootSkillsDir } from '../scripts/build.mjs';

const read = (...path) => readFileSync(join(root, ...path), 'utf8');
const manifest = JSON.parse(read('gemini-extension.json'));
const readme = read('README.md');
const section = readme.slice(readme.indexOf('### Gemini CLI'), readme.indexOf('### Other tools'));
const extensionReadme = read('gemini', 'README.md');
const server = manifest.mcpServers.zenmanage;
const install = '\ngemini extensions install https://github.com/zenmanage/agent-kit\n';

test('the Gemini CLI manifest has the name and version the CLI requires', () => {
  assert.equal(manifest.name, 'zenmanage');
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.ok(manifest.description.length > 0);
});

test('the Gemini CLI connection is streamable HTTP with no header, so people sign in', () => {
  assert.deepEqual(Object.keys(manifest.mcpServers), ['zenmanage']);
  assert.deepEqual(Object.keys(server), ['type', 'url']);
  assert.equal(server.type, 'http');
  assert.equal(server.url, JSON.parse(build().get(`${claudePlugin}/.mcp.json`)).mcpServers.zenmanage.url);
  assert.ok(readSource('essentials.md').includes(`\`${server.url}\``));
});

test('the extension adds nothing but the connection and the skill', () => {
  assert.deepEqual(Object.keys(manifest), ['name', 'version', 'description', 'mcpServers']);
  // Gemini CLI loads these from an extension's root whether or not the manifest names them.
  for (const path of ['GEMINI.md', 'commands', 'hooks', 'agents', 'policies']) assert.equal(existsSync(join(root, path)), false, path);
});

test('the root skills folder carries the same skill as dist/skill', () => {
  const files = build();
  const rootSkills = buildRootSkills();
  const skill = [...files.keys()].filter((path) => path.startsWith('skill/'));
  assert.deepEqual(
    [...rootSkills.keys()].map((path) => `skill/${path}`),
    skill,
  );
  for (const path of skill) assert.equal(readFileSync(join(rootSkillsDir, path.replace(/^skill\//, '')), 'utf8'), files.get(path), path);
  assert.deepEqual(readdirSync(rootSkillsDir), ['zenmanage']);
});

test('the install command is the same in both readmes', () => {
  for (const markdown of [section, extensionReadme]) {
    assert.ok(markdown.includes(install));
    assert.ok(markdown.includes('/mcp auth zenmanage'));
  }
});

test('the token entry reads the token from the environment, under the name that overrides the extension', () => {
  const [, block] = extensionReadme.match(/```json\n([\s\S]*?)```/);
  assert.deepEqual(JSON.parse(block), {
    mcpServers: { zenmanage: { url: server.url, type: server.type, headers: { Authorization: 'Bearer $ZENMANAGE_TOKEN' } } },
  });
});
