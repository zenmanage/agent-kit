import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { build, claudePlugin, kiroPower, readSource, root } from '../scripts/build.mjs';

const files = build();
const manifest = JSON.parse(files.get(`${kiroPower}/plugin.json`));
const mcp = JSON.parse(files.get(`${kiroPower}/mcp.json`));
const server = mcp.mcpServers.zenmanage;
const url = JSON.parse(files.get(`${claudePlugin}/.mcp.json`)).mcpServers.zenmanage.url;
const read = (...path) => readFileSync(join(root, ...path), 'utf8');
const readme = files.get(`${kiroPower}/README.md`);
const rootReadme = read('README.md');
const rootSection = rootReadme.slice(rootReadme.indexOf('### Kiro and Amazon Q Developer'), rootReadme.indexOf('### Other tools'));
const jsonBlocks = (markdown) => [...markdown.matchAll(/```json\n([\s\S]*?)```/g)].map((match) => JSON.parse(match[1]));
const tools = JSON.parse(read('guidance', 'tools.json'));
const reads = tools.read.map((tool) => (typeof tool === 'string' ? tool : tool.name));
const powerUrl = 'https://github.com/zenmanage/agent-kit/tree/main/dist/kiro-power';

test('the manifest names the power and carries what Kiro needs to activate and list it', () => {
  assert.equal(manifest.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
  assert.equal(manifest.name, 'zenmanage');
  assert.match(manifest.name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.ok(manifest.description.length > 0);
  assert.ok(manifest.author.name.length > 0);
  assert.ok(Array.isArray(manifest.keywords) && manifest.keywords.length > 0);
  assert.ok(manifest.keywords.every((keyword) => typeof keyword === 'string' && keyword.length > 0));
});

test('the keywords that activate the power name feature flags and the product', () => {
  assert.ok(manifest.keywords.includes('zenmanage'));
  assert.ok(manifest.keywords.includes('feature flag'));
  assert.ok(manifest.keywords.includes('flag rollout'));
});

test('the connection is one streamable HTTP server with no header or client secret, so people sign in', () => {
  assert.equal(mcp.$schema, 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json');
  assert.deepEqual(Object.keys(mcp).sort(), ['$schema', 'mcpServers']);
  assert.deepEqual(Object.keys(mcp.mcpServers), ['zenmanage']);
  assert.deepEqual(server, { type: 'streamable-http', url });
});

test('the power connects to the same server as the Claude plugin, the guidance and every setup step', () => {
  assert.ok(readSource('essentials.md').includes(`\`${url}\``));
  assert.ok(files.get(`${kiroPower}/dev.kiro/INSTRUCTIONS.md`).includes(`\`${url}\``));
  assert.ok(readme.includes(`\`${url}\``));
  for (const block of jsonBlocks(readme)) {
    if (block.mcpServers) assert.equal(block.mcpServers.zenmanage.url, url);
  }
  assert.ok(rootSection.includes(`\`${url}\``));
});

test('the power carries the same skill as dist/skill', () => {
  const skill = [...files.keys()].filter((path) => path.startsWith('skill/'));
  assert.ok(skill.length > 0);
  for (const path of skill) assert.equal(files.get(`${kiroPower}/${path.replace(/^skill\//, 'skills/')}`), files.get(path), path);
});

test('the power adds nothing but the manifest, the connection, the overview and the skill', () => {
  const paths = [...files.keys()].filter((path) => path.startsWith(`${kiroPower}/`)).map((path) => path.slice(kiroPower.length + 1));
  for (const path of paths) {
    assert.match(path, /^(skills\/|plugin\.json$|mcp\.json$|dev\.kiro\/INSTRUCTIONS\.md$|README\.md$|LICENSE$)/, path);
  }
  assert.ok(paths.includes('dev.kiro/INSTRUCTIONS.md'));
});

test('the overview tells the agent to ask before it changes what an environment serves', () => {
  const overview = files.get(`${kiroPower}/dev.kiro/INSTRUCTIONS.md`);
  assert.match(overview, /Ask the person before you change what any environment serves/);
  assert.match(overview, /`zenmanage` skill/);
});

test('the install URL is the same in both readmes, and the folder it names is built', () => {
  for (const markdown of [readme, rootSection]) assert.match(markdown, new RegExp(`\\n\\s*${powerUrl}\\n`));
  assert.ok(existsSync(join(root, 'dist', kiroPower, 'plugin.json')));
  assert.ok(existsSync(join(root, 'dist', kiroPower, 'dev.kiro', 'INSTRUCTIONS.md')));
});

test('the Add to Kiro link carries the url entry the readme shows', () => {
  for (const markdown of [readme, rootSection]) {
    const link = markdown.match(/https:\/\/kiro\.dev\/launch\/mcp\/add\?name=zenmanage&config=([^)\s]+)/);
    assert.ok(link, 'the link');
    assert.deepEqual(JSON.parse(decodeURIComponent(link[1])), { url });
  }
});

test('the manual entry names no transport type and holds no token', () => {
  const [entry] = jsonBlocks(readme);
  assert.deepEqual(entry, { mcpServers: { zenmanage: { url } } });
});

test('auto-approval covers the read-only tools, and only those', () => {
  const approved = jsonBlocks(readme).find((block) => block.mcpServers?.zenmanage?.autoApprove).mcpServers.zenmanage.autoApprove;
  assert.deepEqual(approved, reads);
  assert.ok(!approved.includes('*'));
  const named = readme.match(/\(([^)]*`list_projects`[^)]*)\)/)[1].match(/`([a-z_]+)`/g).map((name) => name.slice(1, -1));
  assert.deepEqual(named, reads);
});

test('the token entry reads the token from the environment and never holds it', () => {
  const token = jsonBlocks(readme).find((block) => block.mcpServers?.zenmanage?.headers);
  assert.deepEqual(token, {
    mcpServers: { zenmanage: { url, headers: { Authorization: 'Bearer ${ZENMANAGE_TOKEN}' } } },
  });
  assert.doesNotMatch(readme, /pat_[A-Za-z0-9]{8,}|mgt_[A-Za-z0-9]{8,}/);
  assert.match(readme, /Personal access tokens \(`pat_\.\.\.`\) no longer work/);
});

test('the Amazon Q steps name the transport, the URL and the approval choices Amazon Q shows', () => {
  const q = readme.slice(readme.indexOf('## Amazon Q Developer'), readme.indexOf('## Try it'));
  assert.match(q, /transport to `http`/);
  assert.match(q, /\*\*Ask\*\*, \*\*Always allow\*\* or \*\*Deny\*\*/);
  assert.match(q, /Amazon Q Developer CLI is now Kiro CLI/);
  assert.ok(existsSync(join(root, 'dist', 'rules', 'zenmanage.md')));
  assert.ok(q.includes('.amazonq/rules/zenmanage.md'));
});

test('the readme says plainly what has not been tried', () => {
  assert.match(readme, /## Not tried/);
  assert.match(readme, /No Kiro or Amazon Q Developer was installed/);
});

test('the repository root is not a Kiro power of its own', () => {
  // Kiro would otherwise install the whole repository when someone pastes its URL.
  for (const path of ['plugin.json', 'mcp.json', 'dev.kiro', '.kiro']) assert.equal(existsSync(join(root, path)), false, path);
});
