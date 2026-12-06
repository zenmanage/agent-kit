# Zenmanage for Cline

Manage [Zenmanage](https://zenmanage.com) feature flags from Cline, in VS Code, JetBrains and the Cline CLI. You add two things:

- **A connection** to the Zenmanage MCP server at `https://mcp.zenmanage.com/mcp`, so the agent can read and change your flags.
- **A skill** that tells the agent how flags, targets and rollouts fit together, and to ask you before it changes what an environment serves.

You need a Zenmanage account on a paid plan.

Cline has no plugin format for its editor extensions, so there's nothing to install in one step. The two parts below take a minute. If you'd rather have Cline do it, ask it to follow [`llms-install.md`](llms-install.md).

## Add the connection

In Cline, open **MCP Servers**, choose the **Remote Servers** tab and fill in:

| Field | Value |
| --- | --- |
| Server Name | `zenmanage` |
| Server URL | `https://mcp.zenmanage.com/mcp` |
| Transport Type | **Streamable HTTP** |

Then choose **Add Server**.

To edit the file instead, open the **Configure** tab, choose **Configure MCP Servers** and add this under `mcpServers`:

```json
{
  "mcpServers": {
    "zenmanage": {
      "type": "streamableHttp",
      "url": "https://mcp.zenmanage.com/mcp"
    }
  }
}
```

Keep `"type": "streamableHttp"`. Without it, Cline falls back to the legacy SSE transport, which the server doesn't speak.

In the Cline CLI, one command does the same:

```bash
cline mcp add zenmanage https://mcp.zenmanage.com/mcp --transport http --yes
```

## Sign in

You connect by signing in to Zenmanage. There's no token to create or paste.

- **In the extension**, choose **Authenticate** on the `zenmanage` server.
- **In the CLI**, run `cline mcp`, choose **Authorize OAuth** and pick `zenmanage`.

Your browser opens Zenmanage, you check the address you'll be sent back to, and you choose **Allow**. The agent can then do what your account can do. See and revoke your connections under **Profile → App connections**.

The skill guides the agent, but it doesn't limit what a connection can do. To set real limits, [use a Management API token](#use-a-token-instead) with only the scopes you need, and turn on typed confirmation for the environments that matter.

## Add the skill

The skill is the [`dist/skill/zenmanage`](../dist/skill/zenmanage) folder. Cline finds skills in `~/.cline/skills/` for every project, or in `.cline/skills/` for one project, and loads one only when your request is about Zenmanage, so it costs nothing the rest of the time.

```bash
git clone --depth 1 https://github.com/zenmanage/agent-kit.git /tmp/zenmanage-agent-kit
mkdir -p ~/.cline/skills
cp -R /tmp/zenmanage-agent-kit/dist/skill/zenmanage ~/.cline/skills/zenmanage
```

Open the Skills menu (the scale icon beside the model picker) to check that `zenmanage` is there and switched on. To update it, copy the folder again.

To give one repository the guidance without a skill, paste [`dist/agents/AGENTS.snippet.md`](../dist/agents/AGENTS.snippet.md) into a file in its `.clinerules/` folder.

## Approvals

By default, Cline asks before it calls an MCP tool. In the server's tool list, switch on auto-approve for the read-only tools, such as `list_flags` and `get_flag`, and keep being asked for the ones that change something. Don't auto-approve the whole server.

## Use a token instead

For a connection that's shared or runs unattended, or to limit what the agent can do, use a Management API token (`mgt_...`). You choose its scopes, projects and environments. Owners and admins create one under **Account Settings → Management API Tokens**.

Add the header to the server entry:

```json
{
  "mcpServers": {
    "zenmanage": {
      "type": "streamableHttp",
      "url": "https://mcp.zenmanage.com/mcp",
      "headers": {
        "Authorization": "Bearer mgt_your_token_here"
      }
    }
  }
}
```

Cline's settings file holds the header as plain text, so keep that file out of version control and out of screen shares. A server with a header doesn't ask you to sign in.

Personal access tokens (`pat_...`) no longer work. If your own entry for the server still sends one, replace it with the entry above and sign in.

## Roo Code and Kilo Code

Roo Code was shut down on 15 May 2026, so there's no package for it. [Kilo Code](../kilo/README.md) has its own readme.

## Try it

- "What does the `new-checkout` flag serve in production?"
- "Add a boolean flag called `dark-mode` to the web project."
- "Roll the new value out to 10% of staging."

## Help

- [MCP server setup guide and tool reference](https://zenmanage.com/developers/reference/mcp-server)
- [Report a problem](https://github.com/zenmanage/agent-kit/issues)
