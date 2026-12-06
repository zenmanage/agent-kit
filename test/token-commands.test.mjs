import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { build, claudePlugin, root } from '../scripts/build.mjs';

const read = (...path) => readFileSync(join(root, ...path), 'utf8');
const url = JSON.parse(build().get(`${claudePlugin}/.mcp.json`)).mcpServers.zenmanage.url;
const readToken = 'read -rs ZENMANAGE_TOKEN';

// A token typed into a command stays in the shell history, so the token commands read it into a variable first (ZEN-2499).
test('the Claude Code token command reads the token from a variable', () => {
  const readme = read('claude', 'README.md');
  assert.ok(readme.includes(`\n${readToken}\nclaude mcp add --transport http zenmanage ${url} --header "Authorization: Bearer $ZENMANAGE_TOKEN"\nunset ZENMANAGE_TOKEN\n`));
  assert.ok(readme.includes('shell history') && readme.includes('press Enter') && readme.includes('`~/.claude.json`') && readme.includes('Keep that file private'));
  assert.ok(!readme.includes('<your-token>'));
});

test('the Copilot CLI token command reads the token from a variable', () => {
  const readme = read('copilot', 'README.md');
  assert.ok(readme.includes(`\n${readToken}\ncopilot mcp add --transport http --header "Authorization: Bearer $ZENMANAGE_TOKEN" zenmanage ${url}\nunset ZENMANAGE_TOKEN\n`));
  assert.ok(readme.includes('shell history') && readme.includes('press Enter') && readme.includes('`~/.copilot/mcp-config.json`') && readme.includes('Keep that file private'));
  assert.ok(!readme.includes('mcp add --transport http --header "Authorization: Bearer <your-token>"'));
});
