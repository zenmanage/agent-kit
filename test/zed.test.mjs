import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { build, claudePlugin, readSource, root } from '../scripts/build.mjs';

const files = build();
const url = JSON.parse(files.get(`${claudePlugin}/.mcp.json`)).mcpServers.zenmanage.url;
const read = (...path) => readFileSync(join(root, ...path), 'utf8');
const zedReadme = read('zed', 'README.md');
const registry = JSON.parse(read('zed', 'server.json'));
const readme = read('README.md');
const rootZed = readme.slice(readme.indexOf('### Zed'), readme.indexOf('### Other tools'));
const jsonBlocks = (markdown) => [...markdown.matchAll(/```json\n([\s\S]*?)```/g)].map((match) => JSON.parse(match[1]));

test('Zed connects to the same server with a url and no header, so people sign in', () => {
  const remote = { context_servers: { zenmanage: { url } } };
  assert.deepEqual(jsonBlocks(zedReadme)[0], remote);
  assert.deepEqual(jsonBlocks(rootZed)[0], remote);
  assert.ok(readSource('essentials.md').includes(`\`${url}\``));
});

test('the Zed token entry sends the header the server reads, with a placeholder for the token', () => {
  const token = jsonBlocks(zedReadme).find((block) => block.context_servers?.zenmanage?.headers);
  assert.deepEqual(token.context_servers.zenmanage.headers, { Authorization: 'Bearer mgt_your_token_here' });
  assert.equal(token.context_servers.zenmanage.url, url);
});

test('the Zed approvals allow the read-only tools, and only those, and leave the default at confirm', () => {
  const { agent } = jsonBlocks(zedReadme).find((block) => block.agent);
  assert.equal(agent.tool_permissions.default, 'confirm');
  const tools = JSON.parse(read('guidance', 'tools.json'));
  const reads = tools.read.map((tool) => (typeof tool === 'string' ? tool : tool.name));
  const allowed = Object.entries(agent.tool_permissions.tools);
  assert.deepEqual(
    allowed.map(([key]) => key),
    reads.map((name) => `mcp:zenmanage:${name}`),
  );
  assert.ok(allowed.every(([, rule]) => rule.default === 'allow'));
});

test('the skill Zed is told to copy is built, and is named like its folder', () => {
  assert.ok(files.get('skill/zenmanage/SKILL.md'));
  assert.ok(existsSync(join(root, 'dist', 'skill', 'zenmanage', 'SKILL.md')));
  for (const text of [zedReadme, rootZed]) {
    assert.ok(text.includes('dist/skill/zenmanage'));
    assert.ok(text.includes('~/.agents/skills'));
  }
});

test('the registry copy is the live entry: one hosted Streamable HTTP server, with only an optional token header', () => {
  assert.equal(registry.$schema, 'https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json');
  // The name the server is already published under. A different name would be a second entry for the same server.
  assert.equal(registry.name, 'com.zenmanage/mcp-server');
  assert.equal(registry.remotes.length, 1);
  const [remote] = registry.remotes;
  assert.equal(remote.type, 'streamable-http');
  assert.equal(remote.url, url);
  // Signing in is the default, so the one header is optional and only names the token's shape.
  assert.equal(remote.headers.length, 1);
  assert.equal(remote.headers[0].name, 'Authorization');
  assert.notEqual(remote.headers[0].isRequired, true);
  assert.equal(remote.headers[0].isSecret, true);
  assert.equal(registry.packages, undefined);
  // The source repository is private, so the entry has no link to it.
  assert.equal(registry.repository, undefined);
  assert.ok(registry.description.length <= 100, 'the registry limits the description to 100 characters');
  assert.match(registry.version, /^\d+\.\d+\.\d+$/);
  assert.doesNotMatch(JSON.stringify(registry), /mgt_[a-z0-9]{8,}|pat_|\{[a-z_]+\}/);
});

test('the readme links the live listing and says not to publish the copy', () => {
  assert.ok(zedReadme.includes('registry.modelcontextprotocol.io/v0.1/servers/com.zenmanage%2Fmcp-server'));
  assert.match(zedReadme, /Don't publish this file/);
});

test('the readme says why there is no Zed extension, so nobody adds one the registry will refuse', () => {
  assert.match(zedReadme, /There's no extension to install/);
  assert.match(zedReadme, /stopped accepting new MCP server extensions/);
  assert.match(rootZed, /stopped accepting new MCP server extensions/);
});

test('no folder in the repository is read as configuration by Zed', () => {
  // Contributors open this repository in Zed, which reads these as instructions and skills.
  for (const path of ['.rules', '.cursorrules', '.windsurfrules', '.clinerules', 'AGENTS.md', 'AGENT.md', 'CLAUDE.md', 'GEMINI.md', '.zed', '.agents/skills']) {
    assert.equal(existsSync(join(root, path)), false, path);
  }
});
