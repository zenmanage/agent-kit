// Builds the wrappers in dist/ and the root skills/ folder from the sources in guidance/.
//   node scripts/build.mjs          write them
//   node scripts/build.mjs --check  fail if they are out of date
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const distDir = join(root, 'dist');

/** The skill at the repository root. gemini-extension.json and .antigravity-plugin/plugin.json share it. */
export const rootSkillsDir = join(root, 'skills');

/** The Claude plugin's folder inside dist/. .claude-plugin/marketplace.json points at it. */
export const claudePlugin = 'claude-plugin';

/** The Cursor plugin's folder inside dist/. .cursor-plugin/marketplace.json points at it. */
export const cursorPlugin = 'cursor-plugin';

/** The GitHub Copilot plugin's folder inside dist/. .github/plugin/marketplace.json points at it. */
export const copilotPlugin = 'copilot-plugin';

/** The Codex plugin's folder inside dist/. .agents/plugins/marketplace.json points at it. */
export const codexPlugin = 'codex-plugin';

/** The Windsurf and Devin plugin's folder inside dist/. `devin plugins install zenmanage/agent-kit#dist/devin-plugin` installs it. */
export const devinPlugin = 'devin-plugin';

/** The Kiro power's folder inside dist/. Kiro installs it from a repository URL that names this folder. */
export const kiroPower = 'kiro-power';

/** The Amp skill's folder inside dist/. The skill folder inside it holds an mcp.json, which Amp reads as the skill's own MCP server. */
export const ampSkill = 'amp-skill';

const NOTICE = '<!-- Generated from guidance/ by scripts/build.mjs. Edit the source, not this file. -->';

export function readSource(name) {
  return readFileSync(join(root, 'guidance', name), 'utf8').trim();
}

function readRootFile(...path) {
  return `${readFileSync(join(root, ...path), 'utf8').trim()}\n`;
}

/** Pushes every heading down one level, so a document can sit under another title. */
export function demote(markdown) {
  return markdown.replace(/^(#+) /gm, '#$1 ');
}

function moreDetail(base) {
  return [
    '## More detail',
    '',
    `- [How flags, targets and rollouts work](${base}/concepts.md)`,
    `- [Common tasks, step by step](${base}/workflows.md): read this before you change anything.`,
  ].join('\n');
}

function document(...parts) {
  return `${parts.join('\n\n')}\n`;
}

/** The web link behind an "Add to Cursor" button. `server` is one entry of an mcp.json file. */
export function cursorInstallLink(name, server) {
  const config = Buffer.from(JSON.stringify(server)).toString('base64');
  return `https://cursor.com/install-mcp?${new URLSearchParams({ name, config })}`;
}

/** The web link behind an "Add to VS Code" button. `server` is one entry of a VS Code mcp.json file. */
export function vscodeInstallLink(name, server) {
  const link = `vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name, ...server }))}`;
  return `https://vscode.dev/redirect?url=${encodeURIComponent(link)}`;
}

/** The skill's files, each keyed by `<dir>/<skill name>/<path>`. */
function skillAt(dir) {
  const meta = JSON.parse(readSource('meta.json'));
  // JSON.stringify gives a quoted string that is also valid YAML, whatever the description holds.
  const frontmatter = ['---', `name: ${meta.name}`, `description: ${JSON.stringify(meta.description)}`, '---'].join('\n');
  const skill = [
    ['SKILL.md', document(frontmatter, NOTICE, readSource('essentials.md'), moreDetail('references'))],
    ['references/concepts.md', document(NOTICE, readSource('concepts.md'))],
    ['references/workflows.md', document(NOTICE, readSource('workflows.md'))],
  ];
  return skill.map(([path, content]) => [[dir, meta.name, path].filter(Boolean).join('/'), content]);
}

/** Every generated file in the root skills/ folder, keyed by its path inside it. */
export function buildRootSkills() {
  return new Map(skillAt(''));
}

/** Every generated file in dist/, keyed by its path inside it. Text is a string, an image is a Buffer. */
export function build() {
  const meta = JSON.parse(readSource('meta.json'));
  const essentials = readSource('essentials.md');
  const concepts = readSource('concepts.md');
  const workflows = readSource('workflows.md');
  const icon = readFileSync(join(root, 'brand', 'icon.png'));
  const license = readRootFile('LICENSE');
  const readme = (tool) => document(NOTICE, readRootFile(tool, 'README.md').trim());

  return new Map([
    ...skillAt('skill'),
    ...skillAt(`${claudePlugin}/skills`),
    [`${claudePlugin}/.claude-plugin/plugin.json`, readRootFile('claude', 'plugin.json')],
    [`${claudePlugin}/.claude-plugin/icon.png`, icon],
    [`${claudePlugin}/.mcp.json`, readRootFile('claude', '.mcp.json')],
    [`${claudePlugin}/README.md`, readme('claude')],
    [`${claudePlugin}/LICENSE`, license],
    ...skillAt(`${cursorPlugin}/skills`),
    [`${cursorPlugin}/.cursor-plugin/plugin.json`, readRootFile('cursor', 'plugin.json')],
    [`${cursorPlugin}/assets/logo.png`, icon],
    [`${cursorPlugin}/mcp.json`, readRootFile('cursor', 'mcp.json')],
    [`${cursorPlugin}/README.md`, readme('cursor')],
    [`${cursorPlugin}/LICENSE`, license],
    ...skillAt(`${copilotPlugin}/skills`),
    [`${copilotPlugin}/plugin.json`, readRootFile('copilot', 'plugin.json')],
    [`${copilotPlugin}/mcp.json`, readRootFile('copilot', 'mcp.json')],
    [`${copilotPlugin}/README.md`, readme('copilot')],
    [`${copilotPlugin}/LICENSE`, license],
    ...skillAt(`${codexPlugin}/skills`),
    [`${codexPlugin}/plugin.json`, readRootFile('codex', 'plugin.json')],
    [`${codexPlugin}/assets/logo.png`, icon],
    [`${codexPlugin}/mcp.json`, readRootFile('codex', 'mcp.json')],
    [`${codexPlugin}/README.md`, readme('codex')],
    [`${codexPlugin}/LICENSE`, license],
    ...skillAt(`${devinPlugin}/skills`),
    [`${devinPlugin}/.devin-plugin/plugin.json`, readRootFile('devin', 'plugin.json')],
    [`${devinPlugin}/assets/logo.png`, icon],
    [`${devinPlugin}/.mcp.json`, readRootFile('devin', '.mcp.json')],
    [`${devinPlugin}/README.md`, readme('devin')],
    [`${devinPlugin}/LICENSE`, license],
    ...skillAt(`${kiroPower}/skills`),
    [`${kiroPower}/plugin.json`, readRootFile('kiro', 'plugin.json')],
    [`${kiroPower}/mcp.json`, readRootFile('kiro', 'mcp.json')],
    [`${kiroPower}/dev.kiro/INSTRUCTIONS.md`, document(NOTICE, readRootFile('kiro', 'INSTRUCTIONS.md').trim())],
    [`${kiroPower}/README.md`, readme('kiro')],
    [`${kiroPower}/LICENSE`, license],
    ...skillAt(ampSkill),
    [`${ampSkill}/${meta.name}/mcp.json`, readRootFile('amp', 'mcp.json')],
    [`rules/${meta.name}.md`, document(NOTICE, essentials, moreDetail(meta.sourceUrl))],
    [
      'agents/AGENTS.snippet.md',
      document(`<!-- ${meta.name}:start -->`, NOTICE, demote(essentials), demote(moreDetail(meta.sourceUrl)), `<!-- ${meta.name}:end -->`),
    ],
    [`prompt/${meta.name}.md`, document(NOTICE, essentials, demote(concepts), demote(workflows))],
  ]);
}

function listFiles(dir) {
  try {
    return readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name !== '.DS_Store')
      .map((entry) => relative(dir, join(entry.parentPath, entry.name)).replaceAll('\\', '/'));
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

/** The folders this script owns, with what belongs in each. */
function outputs() {
  return [
    { dir: distDir, files: build() },
    { dir: rootSkillsDir, files: buildRootSkills() },
  ];
}

/** Generated paths, from the repository root, that are missing, changed or no longer generated. */
export function staleFiles() {
  return outputs()
    .flatMap(({ dir, files }) => {
      const changed = [...files].filter(([path, content]) => {
        try {
          return !readFileSync(join(dir, path)).equals(Buffer.from(content));
        } catch (error) {
          if (error.code === 'ENOENT') return true;
          throw error;
        }
      });
      const extra = listFiles(dir).filter((path) => !files.has(path));
      return [...changed.map(([path]) => path), ...extra].map((path) => `${relative(root, dir)}/${path}`);
    })
    .sort();
}

function write() {
  for (const { dir, files } of outputs()) {
    rmSync(dir, { recursive: true, force: true });
    for (const [path, content] of files) {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), content);
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  if (process.argv.includes('--check')) {
    const stale = staleFiles();
    if (stale.length > 0) {
      console.error(`Generated files are out of date. Run "npm run build" and commit:\n  ${stale.join('\n  ')}`);
      process.exit(1);
    }
  } else {
    write();
  }
}
