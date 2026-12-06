# Zenmanage for Zed

Manage [Zenmanage](https://zenmanage.com) feature flags from Zed's agent panel. You add two things:

- **A connection** to the Zenmanage MCP server at `https://mcp.zenmanage.com/mcp`, so the agent can read and change your flags.
- **A skill** that tells the agent how flags, targets and rollouts fit together, and to ask you before it changes what an environment serves.

You need a Zenmanage account on a paid plan.

There's no extension to install. A Zed extension can only start a local command, and it can't point Zed at a hosted server. Zed has also stopped accepting new MCP server extensions while it moves them to the [official MCP registry](https://registry.modelcontextprotocol.io). The connection below is Zed's own way to add a hosted server, and it takes a minute.

## Add the connection

In Zed, run `agent: open settings` from the command palette and choose **MCP Servers**. Click **Add Server** in the page header, choose **Add Remote Server** and enter the URL.

To edit the file instead, run `zed: open settings` from the command palette and add this under `context_servers`:

```json
{
  "context_servers": {
    "zenmanage": {
      "url": "https://mcp.zenmanage.com/mcp"
    }
  }
}
```

If the file already has a `context_servers` object, add the `zenmanage` entry to it.

## Sign in

You connect by signing in to Zenmanage. There's no token to create or paste. Zed notices the server asks for sign-in and prompts you to authenticate.

Your browser opens Zenmanage, you check the address you'll be sent back to, and you choose **Allow**. Zed sends you back to a local address on your own machine (`http://127.0.0.1` and a port), which Zenmanage accepts. The agent can then do what your account can do. See and revoke your connections under **Profile → App connections**.

The skill guides the agent, but it doesn't limit what a connection can do. To set real limits, [use a Management API token](#use-a-token-instead) with only the scopes you need, and turn on typed confirmation for the environments that matter.

## Add the skill

The skill is the [`dist/skill/zenmanage`](../dist/skill/zenmanage) folder. Zed finds skills in `~/.agents/skills/` for every project, or in `.agents/skills/` for one project (Zed loads those only from a worktree you've trusted), and loads one only when your request is about Zenmanage, so it costs nothing the rest of the time.

```bash
git clone --depth 1 https://github.com/zenmanage/agent-kit.git /tmp/zenmanage-agent-kit
mkdir -p ~/.agents/skills
cp -R /tmp/zenmanage-agent-kit/dist/skill/zenmanage ~/.agents/skills/zenmanage
```

Open **Settings → AI → Skills** to check that `zenmanage` is there. To update it, copy the folder again.

To give one repository the guidance without a skill, paste [`dist/agents/AGENTS.snippet.md`](../dist/agents/AGENTS.snippet.md) into its `AGENTS.md`. Zed reads that file, and `.rules`, `CLAUDE.md` and a few others, as instructions for every conversation in the project.

## Approvals

By default, Zed asks before the agent calls an MCP tool. Allow the read-only tools, and keep being asked for the ones that change something, by adding a rule per tool to your settings. The key is `mcp:zenmanage:` followed by the tool name:

```json
{
  "agent": {
    "tool_permissions": {
      "default": "confirm",
      "tools": {
        "mcp:zenmanage:list_projects": { "default": "allow" },
        "mcp:zenmanage:list_environments": { "default": "allow" },
        "mcp:zenmanage:list_flags": { "default": "allow" },
        "mcp:zenmanage:get_flag": { "default": "allow" },
        "mcp:zenmanage:evaluate_flag": { "default": "allow" },
        "mcp:zenmanage:list_flag_values": { "default": "allow" },
        "mcp:zenmanage:list_targets": { "default": "allow" },
        "mcp:zenmanage:get_target": { "default": "allow" },
        "mcp:zenmanage:list_target_rules": { "default": "allow" },
        "mcp:zenmanage:list_segments": { "default": "allow" }
      }
    }
  }
}
```

Don't set the global `default` to `allow`. Publishing and deleting are the calls you want to be asked about. This needs Zed 0.224 or newer.

## Use a token instead

For a connection that's shared or runs unattended, or to limit what the agent can do, use a Management API token (`mgt_...`). You choose its scopes, projects and environments. Owners and admins create one under **Account Settings → Management API Tokens**.

Add the header to the server entry:

```json
{
  "context_servers": {
    "zenmanage": {
      "url": "https://mcp.zenmanage.com/mcp",
      "headers": {
        "Authorization": "Bearer mgt_your_token_here"
      }
    }
  }
}
```

Zed's settings file holds the header as plain text, so keep that file out of version control and out of screen shares. A server with an `Authorization` header doesn't ask you to sign in.

Personal access tokens (`pat_...`) no longer work. If your own entry for the server still sends one, replace it with the entry above and sign in.

## The registry entry

The server is listed in the [official MCP registry](https://registry.modelcontextprotocol.io) as `com.zenmanage/mcp-server` ([the listing](https://registry.modelcontextprotocol.io/v0.1/servers/com.zenmanage%2Fmcp-server/versions/latest)). Zed plans to list servers from there instead of from extensions.

[`server.json`](server.json) is a copy of that entry. The source is `server.json` in the private `zenmanage/mcp-server` repository, which is also where it is published from, so change it there first. Don't publish this file: a second name would make a second entry for the same server.

## Try it

- "What does the `new-checkout` flag serve in production?"
- "Add a boolean flag called `dark-mode` to the web project."
- "Roll the new value out to 10% of staging."

## Help

- [MCP server setup guide and tool reference](https://zenmanage.com/developers/reference/mcp-server)
- [Report a problem](https://github.com/zenmanage/agent-kit/issues)
