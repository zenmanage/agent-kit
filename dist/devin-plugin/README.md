<!-- Generated from guidance/ by scripts/build.mjs. Edit the source, not this file. -->

# Zenmanage plugin for Windsurf and Devin

Manage [Zenmanage](https://zenmanage.com) feature flags from Windsurf, which is now Devin Desktop, and from the Devin CLI. The plugin brings two things:

- **A connection** to the Zenmanage MCP server at `https://mcp.zenmanage.com/mcp`, so the agent can read and change your flags.
- **A skill** that tells the agent how flags, targets and rollouts fit together, and to ask you before it changes what an environment serves.

You need a Zenmanage account on a paid plan.

## Devin Desktop and Devin CLI

In the CLI, install the plugin from this repository:

```bash
devin plugins install zenmanage/agent-kit#dist/devin-plugin
```

In Devin Desktop, open **Customize → Plugins**, choose **Add plugin → From repository**, enter `zenmanage/agent-kit` and set the subdirectory to `dist/devin-plugin`.

To get later changes, run `devin plugins update zenmanage`.

## Sign in

You connect by signing in to Zenmanage. There's no token to create or paste.

- **In the CLI**, run `devin mcp login zenmanage`.
- **In Devin Desktop**, open **Customize → MCPs** and choose **Authenticate** on the `zenmanage` server.

Your browser opens Zenmanage, you check the address you'll be sent back to, and you choose **Allow**. The agent can then do what your account can do. See and revoke your connections under **Profile → App connections**.

The skill guides the agent, but it doesn't limit what a connection can do. To set real limits, [use a Management API token](#use-a-token-instead) with only the scopes you need, and turn on typed confirmation for the environments that matter.

## Approvals

By default, Devin asks before it calls an MCP tool, and lets you allow a tool or the whole server so it stops asking. Allow the read-only tools, such as `list_flags` and `get_flag`, and keep being asked for the ones that change something.

## Windsurf in JetBrains and other editors

The Windsurf plugins for JetBrains, VS Code and other editors don't take Devin plugins. Add the server by hand: in Cascade's MCP menu, choose **Open MCP config file** and add the entry below. Press refresh in the MCP menu afterwards, then sign in when Windsurf opens your browser.

```json
{
  "mcpServers": {
    "zenmanage": {
      "serverUrl": "https://mcp.zenmanage.com/mcp"
    }
  }
}
```

For the guidance, copy [the `skills/zenmanage` folder](https://github.com/zenmanage/agent-kit/tree/main/skills/zenmanage) into your workspace as `.devin/skills/zenmanage`.

## Use a token instead

For a connection that's shared or runs unattended, or to limit what the agent can do, use a Management API token (`mgt_...`). You choose its scopes, projects and environments. Owners and admins create one under **Account Settings → Management API Tokens**.

The plugin's own connection only signs in, so don't install the plugin. If you already have, remove it with `devin plugins remove zenmanage`. Then add the server yourself, with the token read from an environment variable so the file holds no secret. Put this in `.devin/mcp_config.local.json`, which is kept out of version control:

```json
{
  "mcpServers": {
    "zenmanage": {
      "url": "https://mcp.zenmanage.com/mcp",
      "headers": {
        "Authorization": "Bearer ${env:ZENMANAGE_TOKEN}"
      }
    }
  }
}
```

Set `ZENMANAGE_TOKEN` wherever Devin starts. For the guidance, copy [the `skills/zenmanage` folder](https://github.com/zenmanage/agent-kit/tree/main/skills/zenmanage) into `~/.config/devin/skills/`.

Personal access tokens (`pat_...`) no longer work. If your own entry for the server still sends one, remove it and sign in.

## Try it

- "What does the `new-checkout` flag serve in production?"
- "Add a boolean flag called `dark-mode` to the web project."
- "Roll the new value out to 10% of staging."

## Help

- [MCP server setup guide and tool reference](https://zenmanage.com/developers/reference/mcp-server)
- [Report a problem](https://github.com/zenmanage/agent-kit/issues)
