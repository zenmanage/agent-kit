import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { build, claudePlugin, copilotPlugin, readSource, root, vscodeInstallLink } from '../scripts/build.mjs';

const files = build();
const pluginJson = (path) => JSON.parse(files.get(`${copilotPlugin}/${path}`));
const manifest = pluginJson('plugin.json');
const mcp = pluginJson('mcp.json');
const marketplace = JSON.parse(readFileSync(join(root, '.github', 'plugin', 'marketplace.json'), 'utf8'));
const readme = readFileSync(join(root, 'README.md'), 'utf8');
const section = readme.slice(readme.indexOf('### GitHub Copilot'), readme.indexOf('### Other tools'));
const snippets = [...section.matchAll(/```json\n([\s\S]*?)```/g)].map((match) => JSON.parse(match[1]));
const server = mcp.mcpServers.zenmanage;

// The Agent Plugins 1.0 schemas are closed: https://agent-plugins.org/schemas/1.0.0/plugin.schema.json
const manifestFields = ['$schema', 'name', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords', 'extensions'];
const pluginName = /^(?!.*(?:--|\.\.))[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/;

const unknown = (object, allowed) => Object.keys(object).filter((key) => !allowed.includes(key));

test('the Copilot manifest is an Agent Plugins 1.0 manifest', () => {
  assert.equal(manifest.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
  assert.deepEqual(unknown(manifest, manifestFields), []);
  assert.deepEqual(unknown(manifest.author, ['name', 'email', 'url']), []);
  assert.match(manifest.name, pluginName);
  assert.ok(manifest.name.length <= 64);
});

test('the Copilot MCP file is an Agent Plugins 1.0 file with no header, so people sign in', () => {
  assert.equal(mcp.$schema, 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json');
  assert.deepEqual(Object.keys(mcp), ['$schema', 'mcpServers']);
  assert.deepEqual(Object.keys(mcp.mcpServers), ['zenmanage']);
  assert.deepEqual(Object.keys(server), ['type', 'url']);
  assert.equal(server.type, 'streamable-http');
});

test('the Copilot marketplace points at the built plugin', () => {
  assert.deepEqual(unknown(marketplace, ['name', 'owner', 'metadata', 'plugins']), []);
  const [entry, ...others] = marketplace.plugins;
  assert.equal(others.length, 0);
  assert.equal(entry.source, `./dist/${copilotPlugin}`);
  assert.equal(entry.name, manifest.name);
  assert.equal(entry.description, manifest.description);
});

test('no other marketplace file shadows the Copilot one', () => {
  // Copilot CLI and VS Code use the first of these that exists, ahead of .github/plugin/ and then .claude-plugin/.
  for (const path of ['marketplace.json', '.plugin/marketplace.json']) assert.equal(existsSync(join(root, path)), false, path);
});

test('the Copilot plugin connects to the same server as the Claude plugin, the guidance and its readme', () => {
  assert.equal(server.url, JSON.parse(files.get(`${claudePlugin}/.mcp.json`)).mcpServers.zenmanage.url);
  assert.ok(readSource('essentials.md').includes(`\`${server.url}\``));
  assert.ok(files.get(`${copilotPlugin}/README.md`).includes(`\`${server.url}\``));
});

test('the Copilot plugin carries the same skill as dist/skill', () => {
  const skill = [...files.keys()].filter((path) => path.startsWith('skill/'));
  assert.ok(skill.length > 0);
  for (const path of skill) assert.equal(files.get(`${copilotPlugin}/${path.replace(/^skill\//, 'skills/')}`), files.get(path), path);
});

test('the readme button adds the same server the plugin connects to', () => {
  assert.ok(section.includes(`](${vscodeInstallLink('zenmanage', { type: 'http', url: server.url })})`));
});

test('an install link carries the server name and its config', () => {
  const config = { type: 'http', url: 'https://example.com/mcp?a=b&c=%20(d) #e' };
  const link = new URL(vscodeInstallLink('example', config));
  assert.equal(`${link.origin}${link.pathname}`, 'https://vscode.dev/redirect');
  const inner = link.searchParams.get('url');
  assert.ok(inner.startsWith('vscode:mcp/install?'));
  assert.deepEqual(JSON.parse(decodeURIComponent(inner.slice(inner.indexOf('?') + 1))), { name: 'example', ...config });
});

test('the JetBrains steps add the same server', () => {
  const [jetbrains] = snippets;
  assert.deepEqual(jetbrains, { servers: { zenmanage: { url: server.url } } });
});

test('cloud agent gets a secret and only the tools that read', () => {
  // It calls MCP tools without asking, so a tool that writes must not slip into the allowlist.
  const cloud = snippets[1].mcpServers.zenmanage;
  assert.equal(cloud.url, server.url);
  assert.equal(cloud.type, 'http');
  assert.deepEqual(cloud.tools, JSON.parse(readSource('tools.json')).read);
  assert.deepEqual(cloud.headers, { Authorization: '$COPILOT_MCP_ZENMANAGE_AUTH' });
});
