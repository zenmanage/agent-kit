import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { test } from 'node:test';
import { build, claudePlugin, demote, readSource, root, staleFiles } from '../scripts/build.mjs';

const tools = JSON.parse(readSource('tools.json'));
const allTools = Object.values(tools).flat();
const essentials = readSource('essentials.md');
const guidance = [essentials, readSource('concepts.md'), readSource('workflows.md')].join('\n');

/** Tool-shaped names in backticks, e.g. `publish_target`. */
const mentionedTools = new Set(
  [...guidance.matchAll(/`((?:list|get|create|update|delete|publish|complete|initialize|reorder|set|evaluate|pause|resume|archive|restore)_[a-z_]+)`/g)].map(
    (match) => match[1],
  ),
);

test('dist/ matches the sources', () => {
  assert.deepEqual(staleFiles(), []);
});

test('each tool is listed once', () => {
  assert.equal(new Set(allTools).size, allTools.length);
});

test('every tool named in the guidance exists', () => {
  assert.deepEqual(
    [...mentionedTools].filter((name) => !allTools.includes(name)),
    [],
  );
});

test('every tool is covered by the guidance', () => {
  const covered = (name) => mentionedTools.has(name) || (name.startsWith('delete_') && guidance.includes('`delete_*`'));
  assert.deepEqual(
    allTools.filter((name) => !covered(name)),
    [],
  );
});

test('the safe-change rules name every tool that changes what an environment serves', () => {
  const rules = essentials.slice(essentials.indexOf('## Safe-change rules'), essentials.indexOf('## Traps'));
  const named = (name) => rules.includes(`\`${name}\``) || (name.startsWith('delete_') && rules.includes('`delete_*`'));
  assert.deepEqual(
    tools.live.filter((name) => !named(name)),
    [],
  );
});

test('the workflows mark every live call as ask first', () => {
  const workflows = readSource('workflows.md');
  const steps = workflows.slice(0, workflows.indexOf('## When a call fails')).split('\n');
  // The first line in the workflows that tells the agent to call each live tool.
  const unmarked = tools.live.filter((name) => {
    const calls = steps.filter((line) => line.includes(`\`${name}\``) && !/don't|do not/i.test(line));
    return calls.length > 0 && !calls.some((line) => line.includes('(ask first)'));
  });
  assert.deepEqual(unmarked, []);
});

test('the always-loaded text stays small enough for a rules file', () => {
  assert.ok(essentials.length <= 6000, `essentials.md is ${essentials.length} characters`);
});

test('the skill has the frontmatter a skill loader reads', () => {
  const skill = build().get('skill/zenmanage/SKILL.md');
  const [, name, description] = skill.match(/^---\nname: (.+)\ndescription: (.+)\n---\n/) ?? [];
  assert.equal(name, 'zenmanage');
  assert.ok(JSON.parse(description).length <= 1024);
});

test('relative links in the skill point at files that are built', () => {
  const files = build();
  const links = [...files.get('skill/zenmanage/SKILL.md').matchAll(/\]\((references\/[^)]+)\)/g)].map((match) => match[1]);
  assert.equal(links.length, 2);
  for (const link of links) assert.ok(files.has(`skill/zenmanage/${link}`), link);
});

test('the AGENTS.md snippet can be replaced in place and sits under the file title', () => {
  const snippet = build().get('agents/AGENTS.snippet.md');
  assert.ok(snippet.startsWith('<!-- zenmanage:start -->\n'));
  assert.ok(snippet.endsWith('<!-- zenmanage:end -->\n'));
  assert.doesNotMatch(snippet, /^# /m);
});

test('the single-file prompt carries all three sources', () => {
  const prompt = build().get('prompt/zenmanage.md');
  for (const heading of ['# Working with Zenmanage feature flags', '## How flags, targets and rollouts work', '## Common tasks']) {
    assert.ok(prompt.includes(`\n${heading}\n`), heading);
  }
});

test('demote pushes headings down one level and leaves other text alone', () => {
  assert.equal(demote('# A\n\n## B\n\nissue #1'), '## A\n\n### B\n\nissue #1');
});

const pluginJson = (path) => JSON.parse(build().get(`${claudePlugin}/${path}`));
const marketplace = JSON.parse(readFileSync(join(root, '.claude-plugin', 'marketplace.json'), 'utf8'));

test('the marketplace points at the built plugin', () => {
  const manifest = pluginJson('.claude-plugin/plugin.json');
  const [entry, ...others] = marketplace.plugins;
  assert.equal(others.length, 0);
  assert.equal(posix.normalize(entry.source), `dist/${claudePlugin}`);
  assert.ok(entry.source.startsWith('./'), 'a relative source must start with ./');
  assert.equal(entry.name, manifest.name);
  assert.equal(entry.description, manifest.description);
});

test('the plugin has no pinned version, so every merged change reaches the people who installed it', () => {
  assert.equal(pluginJson('.claude-plugin/plugin.json').version, undefined);
  assert.equal(marketplace.plugins[0].version, undefined);
});

test('the plugin sends no header and asks for no token, so people sign in', () => {
  // Claude Code doesn't fall back to signing in when a configured header is rejected.
  const server = pluginJson('.mcp.json').mcpServers.zenmanage;
  assert.deepEqual(Object.keys(server).sort(), ['type', 'url']);
  assert.equal(server.type, 'http');
  assert.equal(pluginJson('.claude-plugin/plugin.json').userConfig, undefined);
});

test('the plugin connects to the server the guidance and its readme name', () => {
  const { url } = pluginJson('.mcp.json').mcpServers.zenmanage;
  assert.ok(essentials.includes(`\`${url}\``));
  assert.ok(build().get(`${claudePlugin}/README.md`).includes(`\`${url}\``));
});

test('the plugin has a listing icon the directory accepts', () => {
  // A square PNG, 512 to 2048 pixels on each side and under 2 MB.
  const icon = build().get(`${claudePlugin}/.claude-plugin/icon.png`);
  assert.equal(icon.subarray(1, 4).toString('latin1'), 'PNG');
  const [width, height] = [icon.readUInt32BE(16), icon.readUInt32BE(20)];
  assert.equal(width, height);
  assert.ok(width >= 512 && width <= 2048, `${width}px`);
  assert.ok(icon.length < 2 * 1024 * 1024, `${icon.length} bytes`);
});

test('the plugin links its privacy policy', () => {
  assert.match(pluginJson('.claude-plugin/plugin.json').privacyPolicyUrl, /^https:\/\/zenmanage\.com\//);
});

test('the plugin carries the same skill as dist/skill', () => {
  const files = build();
  const skill = [...files.keys()].filter((path) => path.startsWith('skill/'));
  assert.ok(skill.length > 0);
  for (const path of skill) assert.equal(files.get(`${claudePlugin}/${path.replace(/^skill\//, 'skills/')}`), files.get(path), path);
});

test('nothing internal ends up in a public file', () => {
  for (const [path, file] of build()) {
    const content = String(file);
    assert.doesNotMatch(content, /\b(ZEN|MAR)-\d+/, path);
    assert.doesNotMatch(content, /linear\.app/, path);
  }
});
