import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { test } from 'node:test';
import { build, claudePlugin, devinPlugin, readSource, root } from '../scripts/build.mjs';

const files = build();
const manifest = JSON.parse(files.get(`${devinPlugin}/.devin-plugin/plugin.json`));
const mcp = JSON.parse(files.get(`${devinPlugin}/.mcp.json`));
const server = mcp.mcpServers.zenmanage;
const readme = readFileSync(join(root, 'README.md'), 'utf8');
const section = readme.slice(readme.indexOf('### Windsurf and Devin'), readme.indexOf('### Other tools'));
const pluginReadme = files.get(`${devinPlugin}/README.md`);
const jsonBlocks = (markdown) => [...markdown.matchAll(/```json\n([\s\S]*?)```/g)].map((match) => JSON.parse(match[1]));
const install = '\ndevin plugins install zenmanage/agent-kit#dist/devin-plugin\n';

test('the Devin manifest names the plugin and its logo, and pins no version, so an update brings every merged change', () => {
  assert.equal(manifest.name, 'zenmanage');
  assert.match(manifest.name, /^[a-z0-9]+([-.][a-z0-9]+)*$/);
  assert.equal(manifest.version, undefined);
  assert.ok(manifest.description.length > 0);
  assert.equal(manifest.mcpServers, undefined, 'servers belong in .mcp.json, and an inline map would suppress it');
});

test('the Devin logo is a square PNG that is built', () => {
  assert.ok(!manifest.logo.startsWith('/') && !manifest.logo.includes('..'));
  const icon = files.get(posix.join(devinPlugin, manifest.logo));
  assert.equal(icon.subarray(1, 4).toString('latin1'), 'PNG');
  assert.equal(icon.readUInt32BE(16), icon.readUInt32BE(20));
});

test('the Devin connection is one server with no header or client secret, so people sign in', () => {
  assert.deepEqual(Object.keys(mcp), ['mcpServers']);
  assert.deepEqual(Object.keys(mcp.mcpServers), ['zenmanage']);
  assert.deepEqual(Object.keys(server).sort(), ['description', 'tokenScope', 'url']);
  // Each member signs in as themselves when an organization installs the plugin.
  assert.equal(server.tokenScope, 'user');
});

test('the Devin plugin connects to the same server as the Claude plugin, the guidance and the setup steps', () => {
  assert.equal(server.url, JSON.parse(files.get(`${claudePlugin}/.mcp.json`)).mcpServers.zenmanage.url);
  assert.ok(readSource('essentials.md').includes(`\`${server.url}\``));
  assert.ok(pluginReadme.includes(`\`${server.url}\``));
});

test('the plugin carries the same skill as dist/skill', () => {
  const skill = [...files.keys()].filter((path) => path.startsWith('skill/'));
  assert.ok(skill.length > 0);
  for (const path of skill) assert.equal(files.get(`${devinPlugin}/${path.replace(/^skill\//, 'skills/')}`), files.get(path), path);
});

test('the plugin adds nothing but the connection and the skill', () => {
  // Devin loads rules, hooks and subagents from a plugin root whether or not the manifest names them.
  const paths = [...files.keys()].filter((path) => path.startsWith(`${devinPlugin}/`)).map((path) => path.slice(devinPlugin.length + 1));
  for (const path of paths) {
    assert.match(path, /^(skills\/|\.devin-plugin\/plugin\.json$|\.mcp\.json$|assets\/logo\.png$|README\.md$|LICENSE$)/, path);
  }
});

test('the install command is the same in both readmes, and the folder it names is built', () => {
  for (const markdown of [section, pluginReadme]) {
    assert.ok(markdown.includes(install));
    assert.ok(markdown.includes('devin mcp login zenmanage'));
  }
  assert.ok(existsSync(join(root, 'dist', devinPlugin, '.devin-plugin', 'plugin.json')));
});

test('no other folder in the repository shadows the Devin plugin', () => {
  // The repository root is also read by other tools, so it must not become a Devin plugin of its own.
  for (const path of ['.devin-plugin', '.mcp.json', 'plugin.json', '.devin']) assert.equal(existsSync(join(root, path)), false, path);
});

test('the Windsurf editor entry uses serverUrl, as the root mcp_config.json does', () => {
  const [editor] = jsonBlocks(pluginReadme);
  assert.deepEqual(editor, { mcpServers: { zenmanage: { serverUrl: server.url } } });
  assert.deepEqual(editor, JSON.parse(readFileSync(join(root, 'mcp_config.json'), 'utf8')));
});

test('the token entry reads the token from the environment and never holds it', () => {
  const [, token] = jsonBlocks(pluginReadme);
  assert.deepEqual(token, {
    mcpServers: { zenmanage: { url: server.url, headers: { Authorization: 'Bearer ${env:ZENMANAGE_TOKEN}' } } },
  });
});
