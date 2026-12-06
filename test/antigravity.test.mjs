import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { build, claudePlugin, root } from '../scripts/build.mjs';

const read = (...path) => readFileSync(join(root, ...path), 'utf8');
const manifest = JSON.parse(read('.antigravity-plugin', 'plugin.json'));
const mcp = JSON.parse(read('mcp_config.json'));
const readme = read('README.md');
const section = readme.slice(readme.indexOf('### Antigravity'), readme.indexOf('### Gemini CLI'));
const pluginReadme = read('antigravity', 'README.md');
const server = mcp.mcpServers.zenmanage;
const url = JSON.parse(build().get(`${claudePlugin}/.mcp.json`)).mcpServers.zenmanage.url;

// The schema is closed: https://antigravity.google/schemas/v1/plugin.json
const manifestFields = ['$schema', 'name', 'displayName', 'description', 'version', 'logo', 'suggestedPrompts', 'skills', 'disabled', 'author', 'homepage', 'repository', 'license', 'keywords', 'extensions'];
const unknown = (object, allowed) => Object.keys(object).filter((key) => !allowed.includes(key));

test('the Antigravity manifest only has fields in the published schema', () => {
  assert.equal(manifest.$schema, 'https://antigravity.google/schemas/v1/plugin.json');
  assert.deepEqual(unknown(manifest, manifestFields), []);
  assert.deepEqual(unknown(manifest.author, ['name', 'email', 'url']), []);
  assert.match(manifest.name, /^[a-z0-9-]+$/);
  assert.ok(manifest.suggestedPrompts.length <= 3);
});

test('the Antigravity logo is a file in the repository', () => {
  const icon = readFileSync(join(root, manifest.logo));
  assert.equal(icon.subarray(1, 4).toString('latin1'), 'PNG');
});

test('the Antigravity connection uses serverUrl with no header, so people sign in', () => {
  assert.deepEqual(Object.keys(mcp), ['mcpServers']);
  assert.deepEqual(Object.keys(mcp.mcpServers), ['zenmanage']);
  // Antigravity doesn't read httpUrl.
  assert.deepEqual(server, { serverUrl: url });
});

test('the repository root adds nothing else to the plugin', () => {
  // Antigravity loads these from a plugin's root. The skill comes from skills/, built like dist/.
  for (const path of ['rules', 'agents', 'hooks.json', 'sidecars']) assert.equal(existsSync(join(root, path)), false, path);
  assert.ok(existsSync(join(root, 'skills', 'zenmanage', 'SKILL.md')));
});

test('the install command is the same in both readmes', () => {
  for (const markdown of [section, pluginReadme]) {
    assert.ok(markdown.includes('\nagy plugin install https://github.com/zenmanage/agent-kit\n'));
  }
});

test('the token command adds the server without the plugin', () => {
  assert.ok(pluginReadme.includes(`\nagy mcp add --header "Authorization: Bearer $ZENMANAGE_TOKEN" zenmanage ${url}\nunset ZENMANAGE_TOKEN\n`));
  assert.ok(pluginReadme.includes('`agy plugin uninstall zenmanage`'));
});
