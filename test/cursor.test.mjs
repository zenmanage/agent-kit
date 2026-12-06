import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { test } from 'node:test';
import { build, claudePlugin, cursorInstallLink, cursorPlugin, readSource, root } from '../scripts/build.mjs';

const files = build();
const pluginJson = (path) => JSON.parse(files.get(`${cursorPlugin}/${path}`));
const manifest = pluginJson('.cursor-plugin/plugin.json');
const marketplace = JSON.parse(readFileSync(join(root, '.cursor-plugin', 'marketplace.json'), 'utf8'));
const servers = pluginJson('mcp.json').mcpServers;

/** The built file a manifest path points at. */
const referenced = (path) => files.get(posix.join(cursorPlugin, path));

// Cursor's schemas refuse unknown fields: https://github.com/cursor/plugins/tree/main/schemas
const manifestFields = [
  ...['name', 'displayName', 'description', 'version', 'minClientVersions', 'author', 'publisher', 'homepage'],
  ...['repository', 'license', 'logo', 'keywords', 'category', 'tags', 'commands', 'agents', 'skills', 'rules'],
  ...['hooks', 'variables', 'mcpServers'],
];
const kebabName = /^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/;

const unknown = (object, allowed) => Object.keys(object).filter((key) => !allowed.includes(key));

test('the Cursor manifest uses only fields Cursor accepts', () => {
  assert.deepEqual(unknown(manifest, manifestFields), []);
  assert.deepEqual(unknown(manifest.author, ['name', 'email']), []);
  assert.match(manifest.name, kebabName);
});

test('the Cursor marketplace points at the built plugin', () => {
  assert.deepEqual(unknown(marketplace, ['name', 'owner', 'metadata', 'plugins']), []);
  assert.deepEqual(unknown(marketplace.owner, ['name', 'email']), []);
  const [entry, ...others] = marketplace.plugins;
  assert.equal(others.length, 0);
  assert.deepEqual(unknown(entry, ['name', 'source', 'description', 'minClientVersions']), []);
  assert.equal(entry.source, `dist/${cursorPlugin}`);
  assert.equal(entry.name, manifest.name);
  assert.equal(entry.description, manifest.description);
});

test('the Cursor plugin sends no header, so people sign in', () => {
  assert.deepEqual(Object.keys(servers), ['zenmanage']);
  assert.deepEqual(Object.keys(servers.zenmanage), ['url']);
  assert.equal(manifest.variables, undefined);
});

test('the Cursor plugin connects to the same server as the Claude plugin, the guidance and its readme', () => {
  const { url } = servers.zenmanage;
  assert.equal(url, JSON.parse(files.get(`${claudePlugin}/.mcp.json`)).mcpServers.zenmanage.url);
  assert.ok(readSource('essentials.md').includes(`\`${url}\``));
  assert.ok(files.get(`${cursorPlugin}/README.md`).includes(`\`${url}\``));
});

test('the files the Cursor manifest names are built', () => {
  assert.ok(referenced(manifest.mcpServers), manifest.mcpServers);
  const logo = referenced(manifest.logo);
  assert.equal(logo?.subarray(1, 4).toString('latin1'), 'PNG');
  assert.equal(logo.readUInt32BE(16), logo.readUInt32BE(20), 'the logo is square');
});

test('the Cursor plugin carries the same skill as dist/skill', () => {
  const skill = [...files.keys()].filter((path) => path.startsWith('skill/'));
  assert.ok(skill.length > 0);
  for (const path of skill) assert.equal(files.get(`${cursorPlugin}/${path.replace(/^skill\//, 'skills/')}`), files.get(path), path);
});

test('the readme button adds the same server the plugin connects to', () => {
  const readme = readFileSync(join(root, 'README.md'), 'utf8');
  assert.ok(readme.includes(`](${cursorInstallLink('zenmanage', servers.zenmanage)})`));
});

test('an install link carries the server name and its config', () => {
  const server = { url: 'https://example.com/mcp?a=b&c=>>>' };
  const link = new URL(cursorInstallLink('example', server));
  assert.equal(link.searchParams.get('name'), 'example');
  assert.deepEqual(JSON.parse(Buffer.from(link.searchParams.get('config'), 'base64')), server);
});
