<!-- Generated from guidance/ by scripts/build.mjs. Edit the source, not this file. -->

# Zenmanage plugin for Claude

Manage [Zenmanage](https://zenmanage.com) feature flags from Claude. The plugin brings two things:

- **A connection** to the Zenmanage MCP server at `https://mcp.zenmanage.com/mcp`, so Claude can read and change your flags.
- **A skill** that tells Claude how flags, targets and rollouts fit together, and to ask you before it changes what an environment serves.

## Sign in

You connect by signing in to Zenmanage. There's no token to create or paste. Your browser opens Zenmanage, you check the address you'll be sent back to, and you choose **Allow**. Claude can then do what your account can do. See and revoke your connections under **Profile → App connections**.

The skill guides Claude, but it doesn't limit what a connection can do. To set real limits, [use a Management API token](#use-a-token-instead) with only the scopes you need, and turn on typed confirmation for the environments that matter.

## Claude Code

Add the marketplace, then install the plugin:

```
/plugin marketplace add zenmanage/agent-kit
/plugin install zenmanage@zenmanage
```

Then run `/mcp`, choose the plugin's `zenmanage` server and sign in.

If you added the server by hand before at the same address, Claude Code keeps using that entry and skips the plugin's. Remove it to sign in through the plugin:

```bash
claude mcp remove zenmanage
```

## claude.ai and Claude Desktop

1. Open [Customize → Plugins](https://claude.ai/customize/plugins), choose **Add → Add marketplace**, enter `zenmanage/agent-kit`, then add **Zenmanage**.
2. Open the plugin and, under **Connectors**, connect `zenmanage` and sign in.

On a Team or Enterprise plan, the **Add marketplace** option appears only if an Owner allows members to add plugins. An Owner also adds the connector under **Organization settings → Connectors**, and each member then connects it with their own account.

If you added a custom connector for Zenmanage with a token before, remove it.

## Use a token instead

For a connection that's shared or runs unattended, or to limit what Claude can do, use a Management API token (`mgt_...`). You choose its scopes, projects and environments. Owners and admins create one under **Account Settings → Management API Tokens**.

The plugin's own connection only signs in. To use a token in Claude Code, add the server by hand. Claude Code uses your entry in place of the plugin's, and the skill still works.

Read the token into a variable first, so it doesn't end up in your shell history. Paste the token when the cursor stops and press Enter. Nothing shows as you type. Your shell fills the variable in before the command runs, so Claude Code saves the token itself in `~/.claude.json`. Keep that file private.

```bash
read -rs ZENMANAGE_TOKEN
claude mcp add --transport http zenmanage https://mcp.zenmanage.com/mcp --header "Authorization: Bearer $ZENMANAGE_TOKEN"
unset ZENMANAGE_TOKEN
```

Personal access tokens (`pat_...`) no longer work. If your own entry for the server still sends one, remove it and sign in.

## Try it

- "What does the `new-checkout` flag serve in production?"
- "Add a boolean flag called `dark-mode` to the web project."
- "Roll the new value out to 10% of staging."

## Help

- [MCP server setup guide and tool reference](https://zenmanage.com/developers/reference/mcp-server)
- [Report a problem](https://github.com/zenmanage/agent-kit/issues)
