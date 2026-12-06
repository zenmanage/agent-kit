import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { build, claudePlugin, readSource, root } from '../scripts/build.mjs';

const files = build();
const url = JSON.parse(files.get(`${claudePlugin}/.mcp.json`)).mcpServers.zenmanage.url;
const read = (...path) => readFileSync(join(root, ...path), 'utf8');
const continueReadme = read('continue', 'README.md');
const block = read('continue', 'zenmanage.yaml');
const readme = read('README.md');
const rootContinue = readme.slice(readme.indexOf('### Continue'), readme.indexOf('### Other tools'));
const yamlBlocks = (markdown) => [...markdown.matchAll(/```yaml\n([\s\S]*?)```/g)].map((match) => match[1]);

// Continue's YAML is read as text here, because the repository has no dependencies. The entry is small
// and flat, so each line is checked as it is written.
const entryLines = [
  '  - name: Zenmanage',
  '    type: streamable-http',
  `    url: ${url}`,
  '    apiKey: ${{ secrets.ZENMANAGE_TOKEN }}',
];

test('the block names the schema Continue requires, and holds one remote Streamable HTTP server', () => {
  assert.equal(block, ['name: Zenmanage', 'version: 0.0.1', 'schema: v1', 'mcpServers:', ...entryLines, ''].join('\n'));
  assert.ok(readSource('essentials.md').includes(`\`${url}\``));
});

test('both readmes show the same connection as the block, in a file and in config.yaml', () => {
  for (const text of [continueReadme, rootContinue]) {
    assert.ok(yamlBlocks(text).includes(block), 'the block is shown whole');
  }
  const shown = yamlBlocks(continueReadme);
  assert.ok(shown.includes(['mcpServers:', ...entryLines, ''].join('\n')), 'the config.yaml entry is shown');
});

test('the connection sends a token Continue reads from a secret, and holds no token', () => {
  assert.doesNotMatch(block, /mgt_|pat_|headers/);
  // Continue sends apiKey as a bearer header, and doesn't read the shell's environment in its IDE extensions.
  assert.match(continueReadme, /`apiKey` is sent as `Authorization: Bearer <token>`/);
  assert.match(continueReadme, /ZENMANAGE_TOKEN=mgt_your_token_here/);
  assert.match(continueReadme, /~\/\.continue\/\.env/);
  assert.match(rootContinue, /ZENMANAGE_TOKEN=mgt_/);
});

test('the readme says why there is no hub block and no sign-in, so nobody adds either', () => {
  for (const text of [continueReadme, rootContinue]) {
    assert.match(text, /June 2026/);
    assert.match(text, /`sse` transport/);
  }
  assert.match(continueReadme, /No hub block\./);
  assert.match(continueReadme, /Streamable HTTP/);
});

test('the approvals name the read-only tools, and only those, as the ones to allow', () => {
  const tools = JSON.parse(read('guidance', 'tools.json'));
  const reads = tools.read.map((tool) => (typeof tool === 'string' ? tool : tool.name));
  const named = continueReadme.match(/\(([^)]*`list_projects`[^)]*)\)/)[1].match(/`([a-z_]+)`/g).map((name) => name.slice(1, -1));
  assert.deepEqual(named, reads);
});

test('the skill Continue is told to copy is built, and is named like its folder', () => {
  assert.ok(files.get('skill/zenmanage/SKILL.md'));
  assert.ok(existsSync(join(root, 'dist', 'skill', 'zenmanage', 'SKILL.md')));
  for (const text of [continueReadme, rootContinue]) {
    assert.ok(text.includes('dist/skill/zenmanage'));
    assert.ok(text.includes('~/.continue/skills'));
  }
});

test('no folder in the repository is read as configuration by Continue', () => {
  // Contributors open this repository in Continue, which reads these as rules, skills and servers.
  for (const path of ['.continue', '.claude/skills', 'AGENTS.md', 'AGENT.md', 'CLAUDE.md']) {
    assert.equal(existsSync(join(root, path)), false, path);
  }
});
