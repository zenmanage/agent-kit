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

### Codex

The Codex plugin connects the MCP server and adds the guidance as a skill. In Codex CLI:

```bash
codex plugin marketplace add zenmanage/agent-kit
```

```bash
codex plugin add zenmanage@zenmanage
```

```bash
codex mcp login zenmanage
```

The last command signs you in with your Zenmanage account. For approvals and tokens, see [the plugin's readme](dist/codex-plugin/README.md).

#### IDE extension

The Codex IDE extension doesn't support plugins, so add the two parts yourself. It shares `~/.codex/config.toml` with Codex CLI.

1. Add the server to `~/.codex/config.toml`:

```toml
[mcp_servers.zenmanage]
url = "https://mcp.zenmanage.com/mcp"
```

2. Sign in: choose **Authenticate** on the `zenmanage` server in the extension's MCP settings, or run `codex mcp login zenmanage`.
3. For the guidance, copy the [`dist/skill/zenmanage/`](dist/skill/zenmanage) folder into `~/.agents/skills/`, or into your repository's `.agents/skills/`.

If you have Codex CLI, `codex mcp add zenmanage --url https://mcp.zenmanage.com/mcp` adds the server and starts sign-in in one step. To give a repository the guidance without installing anything, paste [`dist/agents/AGENTS.snippet.md`](dist/agents/AGENTS.snippet.md) into its `AGENTS.md`.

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

### Antigravity

The Antigravity plugin connects the MCP server and adds the guidance as a skill. In Antigravity CLI:

```bash
agy plugin install https://github.com/zenmanage/agent-kit
```

Then run `agy`, open `/plugin`, expand **zenmanage** under **Installed** and choose **Sign in**. For the Antigravity app and IDE, approvals and tokens, see [the plugin's readme](antigravity/README.md).

### Gemini CLI

The Gemini CLI extension connects the MCP server and adds the guidance as a skill. Gemini CLI now serves Gemini Code Assist Standard and Enterprise licenses and paid API keys; on a free or Google AI Pro or Ultra account, use the Antigravity plugin.

```bash
gemini extensions install https://github.com/zenmanage/agent-kit
```

Then start `gemini` and run `/mcp auth zenmanage` to sign in with your Zenmanage account. For approvals and tokens, see [the extension's readme](gemini/README.md).

To give a repository the guidance without installing anything, paste [`dist/agents/AGENTS.snippet.md`](dist/agents/AGENTS.snippet.md) into its `GEMINI.md`.

### Windsurf and Devin

Windsurf is now Devin Desktop. The plugin connects the MCP server and adds the guidance as a skill, in Devin Desktop and the Devin CLI:

```bash
devin plugins install zenmanage/agent-kit#dist/devin-plugin
```

Then run `devin mcp login zenmanage` to sign in with your Zenmanage account. In Devin Desktop, use **Customize → Plugins → Add plugin → From repository** with the subdirectory `dist/devin-plugin`. For the Windsurf plugins in JetBrains and other editors, approvals and tokens, see [the plugin's readme](devin/README.md).

### Cline

Cline has no plugin format for its editor extensions, so you add the connection and the skill yourself. In the Cline CLI:

```bash
cline mcp add zenmanage https://mcp.zenmanage.com/mcp --transport http --yes
```

In the extension, open **MCP Servers → Remote Servers**, enter that URL and choose **Streamable HTTP**. Then choose **Authenticate** to sign in with your Zenmanage account. Copy [`dist/skill/zenmanage/`](dist/skill/zenmanage) into `~/.cline/skills/` for the guidance. For approvals, tokens and the steps for an agent to follow, see [the readme](cline/README.md) and [`llms-install.md`](cline/llms-install.md).

### Kilo Code

Kilo Code reads one config file in the extension and the CLI. Add the connection to `.kilo/kilo.json`:

```json
{
  "mcp": {
    "zenmanage": { "type": "remote", "url": "https://mcp.zenmanage.com/mcp" }
  }
}
```

Then sign in with your Zenmanage account: run `kilo mcp auth zenmanage`, or choose the sign-in notification in the extension. Copy [`dist/skill/zenmanage/`](dist/skill/zenmanage) into `~/.kilo/skills/` for the guidance. For approvals, tokens and the marketplace entry, see [the readme](kilo/README.md).

Roo Code was shut down on 15 May 2026, so there's no package for it.

### Zed

Zed can't take a plugin for a hosted server: its extensions only start local commands, and it has stopped accepting new MCP server extensions. Add the connection to your settings instead (`zed: open settings file`):

```json
{
  "context_servers": {
    "zenmanage": { "url": "https://mcp.zenmanage.com/mcp" }
  }
}
```

Zed prompts you to sign in with your Zenmanage account. Copy [`dist/skill/zenmanage/`](dist/skill/zenmanage) into `~/.agents/skills/` for the guidance. For approvals, tokens and the registry entry, see [the readme](zed/README.md).

### Continue

Continue has no hub block to add: it made its last release in June 2026 and retired the hub's sign-in. It also runs its own sign-in only for servers that use the `sse` transport, so you connect with a Management API token. Put the token in `~/.continue/.env` as `ZENMANAGE_TOKEN=mgt_...`, then add the connection to `.continue/mcpServers/zenmanage.yaml`, or under `mcpServers` in `~/.continue/config.yaml`:

```yaml
name: Zenmanage
version: 0.0.1
schema: v1
mcpServers:
  - name: Zenmanage
    type: streamable-http
    url: https://mcp.zenmanage.com/mcp
    apiKey: ${{ secrets.ZENMANAGE_TOKEN }}
```

Switch Continue to agent mode, which is the only mode that uses MCP tools. Copy [`dist/skill/zenmanage/`](dist/skill/zenmanage) into `~/.continue/skills/` for the guidance. For approvals and the steps in full, see [the readme](continue/README.md).

### JetBrains AI Assistant and Junie

JetBrains describes no plugin route for adding a hosted MCP server to either tool, so there's no Marketplace plugin. Add the connection to Junie in `~/.junie/mcp/mcp.json`, or `.junie/mcp/mcp.json` in one project:

```json
{
  "mcpServers": {
    "zenmanage": {
      "url": "https://mcp.zenmanage.com/mcp"
    }
  }
}
```

Then run `/mcp` in Junie CLI, select `zenmanage` and choose **Authorize** to sign in with your Zenmanage account; in an IDE, run `/mcp authorize zenmanage`. For AI Assistant, add the same entry under **Settings → Tools → AI Assistant → Model Context Protocol (MCP)**, choosing **HTTP**. Copy [`dist/skill/zenmanage/`](dist/skill/zenmanage) into `~/.agents/skills/` for the guidance. For approvals, tokens and AI Assistant's skills settings, see [the readme](jetbrains/README.md).

### Kiro and Amazon Q Developer

Kiro takes a power, which bundles the connection and the guidance. In Kiro IDE, open the Powers panel, choose **Add Custom Power → Import power from a repository URL** and enter:

```text
https://github.com/zenmanage/agent-kit/tree/main/dist/kiro-power
```

In Kiro CLI V3, clone this repository and run `kiro-cli powers install dist/kiro-power`. Kiro opens your browser to sign in with your Zenmanage account the first time it uses the server. To add only the connection, use [Add to Kiro](https://kiro.dev/launch/mcp/add?name=zenmanage&config=%7B%22url%22%3A%22https%3A%2F%2Fmcp.zenmanage.com%2Fmcp%22%7D) or `kiro-cli mcp add --name zenmanage --url https://mcp.zenmanage.com/mcp --scope global`.

Amazon Q Developer CLI is now Kiro CLI. In the Amazon Q Developer extensions, add the server in the Chat panel's tools menu (**+**) with the transport `http` and the URL `https://mcp.zenmanage.com/mcp`, and copy [`dist/rules/zenmanage.md`](dist/rules/zenmanage.md) to `.amazonq/rules/`. For approvals, tokens and the steps in full, see [the readme](kiro/README.md).

### Amp

Amp has no plugin format, but a skill can carry its own MCP server. The Amp skill is the guidance plus an `mcp.json` that connects the server, in [`dist/amp-skill/zenmanage`](dist/amp-skill/zenmanage). Copy that folder into `~/.config/agents/skills/` (every project) or `.agents/skills/` (one repository):

```bash
git clone --depth 1 https://github.com/zenmanage/agent-kit.git /tmp/zenmanage-agent-kit
mkdir -p ~/.config/agents/skills
cp -R /tmp/zenmanage-agent-kit/dist/amp-skill/zenmanage ~/.config/agents/skills/zenmanage
```

Amp opens your browser to sign in with your Zenmanage account the first time it needs the server. To add only the connection, run `amp mcp add zenmanage https://mcp.zenmanage.com/mcp`. For tokens, `AGENTS.md` guidance and the steps in full, see [the readme](amp/README.md).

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
| `codex/` | The Codex plugin's manifest, MCP connection and readme. |
| `.agents/plugins/marketplace.json` | Lets Codex find its plugin in this repository, ahead of the Claude marketplace file. |
| `cursor/` | The Cursor plugin's manifest, MCP connection and readme. |
| `.cursor-plugin/marketplace.json` | Lets Cursor find the plugin in this repository. |
| `copilot/` | The GitHub Copilot plugin's manifest, MCP connection and readme. |
| `.github/plugin/marketplace.json` | Lets Copilot CLI and VS Code find the plugin in this repository. |
| `antigravity/README.md` | The Antigravity plugin's readme. |
| `.antigravity-plugin/plugin.json`, `mcp_config.json` | The Antigravity plugin's manifest and MCP connection. The repository root is the plugin. |
| `gemini/README.md` | The Gemini CLI extension's readme. |
| `gemini-extension.json` | The Gemini CLI extension's manifest and MCP connection. The repository root is the extension. |
| `cline/` | The Cline readme, and `llms-install.md` for an agent that sets it up. |
| `kilo/` | The Kilo Code readme, and `MCP.yaml`, the entry for the Kilo Marketplace. |
| `continue/` | The Continue readme, and `zenmanage.yaml`, the connection to copy into `.continue/mcpServers/`. |
| `zed/` | The Zed readme, and `server.json`, the entry for the official MCP registry. |
| `jetbrains/` | The JetBrains AI Assistant and Junie readme, and `mcp.json`, the connection to copy into `.junie/mcp/`. |
| `kiro/` | The Kiro power's manifest, MCP connection and overview, and the Kiro and Amazon Q Developer readme. |
| `skills/` | Generated like `dist/`. The Antigravity plugin and the Gemini CLI extension load it from the repository root. |
| `brand/icon.png` | The icon the Claude, Codex, Cursor and Antigravity plugins are listed with. |

Edit the source, then rebuild and test. Commit `dist/` and `skills/` with your change.

```bash
npm run build
```

```bash
npm test
```

There are no dependencies to install. Node 22 or newer is enough.

A package for a particular tool belongs in this repository and takes its text from `dist/`, `skills/` or `scripts/build.mjs`, not from a copy of its own.
