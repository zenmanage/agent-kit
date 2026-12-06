import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { test } from 'node:test';
import { build, claudePlugin, codexPlugin, readSource, root } from '../scripts/build.mjs';

const files = build();
const pluginJson = (path) => JSON.parse(files.get(`${codexPlugin}/${path}`));
const manifest = pluginJson('plugin.json');
const mcp = pluginJson('mcp.json');
const marketplace = JSON.parse(readFileSync(join(root, '.agents', 'plugins', 'marketplace.json'), 'utf8'));
const listing = manifest.extensions['com.openai'].interface;
const readme = readFileSync(join(root, 'README.md'), 'utf8');
const section = readme.slice(readme.indexOf('### Codex'), readme.indexOf('### Cursor'));
const pluginReadme = files.get(`${codexPlugin}/README.md`);
const server = mcp.mcpServers.zenmanage;

// The Agent Plugins 1.0 schemas are closed: https://agent-plugins.org/schemas/1.0.0/plugin.schema.json
const manifestFields = ['$schema', 'name', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords', 'extensions'];

const unknown = (object, allowed) => Object.keys(object).filter((key) => !allowed.includes(key));
const tomlBlocks = (markdown) => [...markdown.matchAll(/```toml\n([\s\S]*?)```/g)].map((match) => match[1].trim());

test('the Codex manifest is an Agent Plugins 1.0 manifest', () => {
  assert.equal(manifest.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
  assert.deepEqual(unknown(manifest, manifestFields), []);
  assert.deepEqual(unknown(manifest.author, ['name', 'email', 'url']), []);
});

test('the Codex plugin has no pinned version, so an upgrade brings every merged change', () => {
  assert.equal(manifest.version, undefined);
});

test('the Codex MCP file is an Agent Plugins 1.0 file with no header, so people sign in', () => {
  assert.equal(mcp.$schema, 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json');
  assert.deepEqual(Object.keys(mcp), ['$schema', 'mcpServers']);
  assert.deepEqual(Object.keys(mcp.mcpServers), ['zenmanage']);
  assert.deepEqual(Object.keys(server), ['type', 'url']);
  assert.equal(server.type, 'streamable-http');
});

test('the Codex listing stays within the limits of OpenAI plugin submissions', () => {
  // https://developers.openai.com/plugins/deploy/submission
  assert.ok(listing.displayName.length <= 30);
  assert.ok(listing.shortDescription.length <= 30, listing.shortDescription);
  assert.ok(listing.longDescription.length <= 4000);
  assert.ok(listing.defaultPrompt.length <= 3);
  for (const prompt of listing.defaultPrompt) assert.ok(prompt.length <= 128, prompt);
  assert.match(listing.brandColor, /^#[0-9A-F]{6}$/i);
  for (const field of ['websiteURL', 'privacyPolicyURL', 'termsOfServiceURL']) {
    assert.match(listing[field], /^https:\/\/zenmanage\.com(\/|$)/, field);
  }
});

test('the Codex listing points at a square icon that is built', () => {
  for (const field of ['logo', 'composerIcon']) {
    assert.ok(listing[field].startsWith('./'), field);
    const icon = files.get(posix.join(codexPlugin, listing[field]));
    assert.equal(icon.subarray(1, 4).toString('latin1'), 'PNG');
    assert.equal(icon.readUInt32BE(16), icon.readUInt32BE(20));
    assert.ok(icon.length < 5 * 1024 * 1024, `${icon.length} bytes`);
  }
});

test('the Codex marketplace points at the built plugin', () => {
  const [entry, ...others] = marketplace.plugins;
  assert.equal(others.length, 0);
  assert.deepEqual(entry.source, { source: 'local', path: `./dist/${codexPlugin}` });
  assert.equal(entry.name, manifest.name);
  assert.deepEqual(entry.policy, { installation: 'AVAILABLE', authentication: 'ON_INSTALL' });
  assert.equal(entry.category, listing.category);
});

test('no other marketplace file in the shared location shadows the Codex one', () => {
  // Codex uses .agents/plugins/marketplace.json first, then api_marketplace.json, then .claude-plugin/.
  assert.equal(existsSync(join(root, '.agents', 'plugins', 'api_marketplace.json')), false);
});

test('the install commands name the marketplace and the plugin', () => {
  for (const markdown of [section, pluginReadme]) {
    assert.ok(markdown.includes('\ncodex plugin marketplace add zenmanage/agent-kit\n'));
    assert.ok(markdown.includes(`\ncodex plugin add ${manifest.name}@${marketplace.name}\n`));
    assert.ok(markdown.includes('\ncodex mcp login zenmanage\n'));
  }
});

test('the Codex plugin connects to the same server as the Claude plugin, the guidance and the setup steps', () => {
  assert.equal(server.url, JSON.parse(files.get(`${claudePlugin}/.mcp.json`)).mcpServers.zenmanage.url);
  assert.ok(readSource('essentials.md').includes(`\`${server.url}\``));
  assert.ok(pluginReadme.includes(`\`${server.url}\``));
  assert.deepEqual(tomlBlocks(section), [`[mcp_servers.zenmanage]\nurl = "${server.url}"`]);
  assert.ok(section.includes(`codex mcp add zenmanage --url ${server.url}`));
});

test('the token entry reads the token from the environment, under the name that replaces the plugin connection', () => {
  const [approvals, token] = tomlBlocks(pluginReadme);
  assert.equal(approvals, `[plugins."${manifest.name}@${marketplace.name}".mcp_servers.zenmanage]\ndefault_tools_approval_mode = "writes"`);
  assert.equal(token, `[mcp_servers.zenmanage]\nurl = "${server.url}"\nbearer_token_env_var = "ZENMANAGE_TOKEN"`);
});

test('the Codex plugin carries the same skill as dist/skill', () => {
  const skill = [...files.keys()].filter((path) => path.startsWith('skill/'));
  assert.ok(skill.length > 0);
  for (const path of skill) assert.equal(files.get(`${codexPlugin}/${path.replace(/^skill\//, 'skills/')}`), files.get(path), path);
});
