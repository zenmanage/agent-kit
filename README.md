# Zenmanage agent kit

Guidance for AI agents that manage [Zenmanage](https://zenmanage.com) feature flags through the MCP server: which tools to call, how flags, targets and rollouts fit together, and what to ask before changing production.

The text is written once, in `guidance/`, and built into the shapes different tools accept.

## Use it

### Claude

The Claude plugin connects the MCP server and adds the guidance as a skill. In Claude Code:

```
/plugin marketplace add zenmanage/agent-kit
/plugin install zenmanage@zenmanage
```

Then run `/mcp` and sign in with your Zenmanage account. For claude.ai and Claude Desktop, or to use a token, see [the plugin's readme](dist/claude-plugin/README.md).

### Cursor

[![Add Zenmanage to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/install-mcp?name=zenmanage&config=eyJ1cmwiOiJodHRwczovL21jcC56ZW5tYW5hZ2UuY29tL21jcCJ9)

The button connects Cursor to the MCP server. Sign in with your Zenmanage account when Cursor asks. To give the agent the guidance too, copy the [`dist/skill/zenmanage/`](dist/skill/zenmanage) folder into `~/.cursor/skills/`.

The Cursor plugin brings the connection and the guidance together:

- **On Cursor Teams or Enterprise**, an admin imports `https://github.com/zenmanage/agent-kit` as a team marketplace, under **Plugins & MCPs** in the dashboard.
- **On one machine**, copy the [`dist/cursor-plugin/`](dist/cursor-plugin) folder to `~/.cursor/plugins/local/zenmanage`, then run **Developer: Reload Window**.

Use the button or the plugin, not both, or Cursor gets the server twice. For tokens, see [the plugin's readme](dist/cursor-plugin/README.md).

### Other tools

Connect your tool to the MCP server first: [setup guide](https://zenmanage.com/developers/reference/mcp-server). Then add the guidance in whichever form your tool supports.

| Your tool supports | Use | How |
| --- | --- | --- |
| Skills | [`dist/skill/zenmanage/`](dist/skill/zenmanage) | Copy the whole folder into your skills folder. |
| A rules file | [`dist/rules/zenmanage.md`](dist/rules/zenmanage.md) | Copy it into your rules folder, adding any header your tool needs. |
| `AGENTS.md` | [`dist/agents/AGENTS.snippet.md`](dist/agents/AGENTS.snippet.md) | Paste it into your project's `AGENTS.md`. Replace everything between the two markers to update it. |
| A prompt | [`dist/prompt/zenmanage.md`](dist/prompt/zenmanage.md) | Everything in one file. |

The skill and the prompt carry all the detail. The rules file and the `AGENTS.md` snippet carry the essentials and link to the rest, so they stay small in your context.

Guidance is not a permission system. An agent can ignore it. To limit what an agent can do, give it a Management API token with only the scopes it needs, and turn on typed confirmation for the environments that matter.

## Change it

| File | Holds |
| --- | --- |
| `guidance/essentials.md` | What an agent always needs: the model, the safe-change rules, the traps. |
| `guidance/concepts.md` | How flags, targets, rules and rollouts work. |
| `guidance/workflows.md` | Common tasks, step by step. |
| `guidance/tools.json` | Every MCP tool, sorted by whether it reads, edits drafts or changes what an environment serves. |
| `guidance/meta.json` | The skill's name and description. |
| `claude/` | The Claude plugin's manifest, MCP connection and readme. |
| `.claude-plugin/marketplace.json` | Lets Claude add this repository as a plugin marketplace. |
| `cursor/` | The Cursor plugin's manifest, MCP connection and readme. |
| `.cursor-plugin/marketplace.json` | Lets Cursor find the plugin in this repository. |
| `brand/icon.png` | The icon both plugins are listed with. |

Edit the source, then rebuild and test. Commit `dist/` with your change.

```bash
npm run build
```

```bash
npm test
```

There are no dependencies to install. Node 22 or newer is enough.

A package for a particular tool belongs in this repository and takes its text from `dist/` or from `scripts/build.mjs`, not from a copy of its own.
