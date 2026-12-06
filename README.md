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

### GitHub Copilot

[![Add Zenmanage to VS Code](https://img.shields.io/badge/VS_Code-Add_Zenmanage-0078d4?style=for-the-badge)](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522zenmanage%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fmcp.zenmanage.com%252Fmcp%2522%257D)

The button connects Copilot in VS Code to the MCP server. Sign in with your Zenmanage account when VS Code asks. To give Copilot the guidance too, copy the [`dist/skill/zenmanage/`](dist/skill/zenmanage) folder into `~/.copilot/skills/`.

The Copilot plugin brings the connection and the guidance together:

- **In Copilot CLI**, run `copilot plugin marketplace add zenmanage/agent-kit`, then `copilot plugin install zenmanage@zenmanage`.
- **In VS Code**, run **Chat: Install Plugin from Source** from the Command Palette and enter `zenmanage/agent-kit`.

Use the button or the plugin, not both. For signing in and tokens, see [the plugin's readme](dist/copilot-plugin/README.md).

#### JetBrains IDEs

In Copilot Chat, switch to agent mode, open the tools menu, choose **Add MCP Tools** and add the server to `mcp.json`. Sign in when asked.

```json
{
  "servers": {
    "zenmanage": {
      "url": "https://mcp.zenmanage.com/mcp"
    }
  }
}
```

For the guidance, copy [`dist/skill/zenmanage/`](dist/skill/zenmanage) into `~/.copilot/skills/`, or into your repository's `.github/skills/`.

#### Cloud agent and code review on GitHub.com

These can't sign in, and they use MCP tools without asking you first. Give them a Management API token with only `projects:read`, `flags:read` and `targets:read`, and allow only the tools that read.

1. Create the token under **Account Settings → Management API Tokens**.
2. In the repository's settings, add an Agents secret named `COPILOT_MCP_ZENMANAGE_AUTH` with the value `Bearer <your-token>`.
3. Under **Settings → Copilot → MCP servers**, add:

```json
{
  "mcpServers": {
    "zenmanage": {
      "type": "http",
      "url": "https://mcp.zenmanage.com/mcp",
      "headers": {
        "Authorization": "$COPILOT_MCP_ZENMANAGE_AUTH"
      },
      "tools": ["list_projects", "list_environments", "list_flags", "get_flag", "evaluate_flag", "list_flag_values", "list_targets", "get_target", "list_target_rules", "list_segments"]
    }
  }
}
```

4. Commit the [`dist/skill/zenmanage/`](dist/skill/zenmanage) folder to the repository as `.github/skills/zenmanage/`.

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
| `copilot/` | The GitHub Copilot plugin's manifest, MCP connection and readme. |
| `.github/plugin/marketplace.json` | Lets Copilot CLI and VS Code find the plugin in this repository. |
| `brand/icon.png` | The icon the Claude and Cursor plugins are listed with. |

Edit the source, then rebuild and test. Commit `dist/` with your change.

```bash
npm run build
```

```bash
npm test
```

There are no dependencies to install. Node 22 or newer is enough.

A package for a particular tool belongs in this repository and takes its text from `dist/` or from `scripts/build.mjs`, not from a copy of its own.
