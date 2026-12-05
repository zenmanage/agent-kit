<!-- Generated from guidance/ by scripts/build.mjs. Edit the source, not this file. -->

# Zenmanage plugin for Claude

Manage [Zenmanage](https://zenmanage.com) feature flags from Claude. The plugin brings two things:

- **A connection** to the Zenmanage MCP server at `https://mcp.zenmanage.com/mcp`, so Claude can read and change your flags.
- **A skill** that tells Claude how flags, targets and rollouts fit together, and to ask you before it changes what an environment serves.

## Get a token first

Claude signs in to Zenmanage with a token you create:

- **Personal access token** (`pat_...`): for your own use. It can do whatever your account can do. Create one under **Profile → Personal Access Tokens**.
- **Management API token** (`mgt_...`): for a shared or unattended connection. You choose its scopes, projects and environments. Owners and admins create one under **Account Settings → Management API Tokens**.

The skill guides Claude, but it doesn't limit what the token can do. To set real limits, use a Management API token with only the scopes you need, and turn on typed confirmation for the environments that matter.

## Claude Code

Add the marketplace, then install the plugin:

```
/plugin marketplace add zenmanage/agent-kit
/plugin install zenmanage@zenmanage
```

Claude Code asks for your token and keeps it in secure storage. Run `/mcp` to check that `zenmanage` is connected. To change the token later, run `/plugin`, select the plugin and configure it.

If you added the server by hand before at the same address, Claude Code keeps using that entry and skips the plugin's. Remove it to use the token you gave the plugin:

```bash
claude mcp remove zenmanage
```

## claude.ai and Claude Desktop

There the plugin and the connection are two steps: add your token to a custom connector, not to the plugin. On a Team or Enterprise plan, the **Add marketplace** option appears only if an Owner allows members to add plugins.

1. Add the skill. Open [Customize → Plugins](https://claude.ai/customize/plugins), choose **Add → Add marketplace**, enter `zenmanage/agent-kit`, then add **Zenmanage**.
2. Add the connection. Open [Customize → Connectors](https://claude.ai/customize/connectors), choose **Add → Add custom connector**, and enter `https://mcp.zenmanage.com/mcp`. Under **Request headers**, add the `authorization` header with the value `Bearer <your-token>`, including the word `Bearer` and the space.

To change the token, remove the connector and add it again.

**On a Team or Enterprise plan, an Owner adds the connector and everyone in the organization uses the same token.** Use a Management API token with the narrowest scopes and environments that will do, not anyone's personal access token. Zenmanage can't tell members' changes apart when they share a token.

## Try it

- "What does the `new-checkout` flag serve in production?"
- "Add a boolean flag called `dark-mode` to the web project."
- "Roll the new value out to 10% of staging."

## Help

- [MCP server setup guide and tool reference](https://zenmanage.com/developers/reference/mcp-server)
- [Report a problem](https://github.com/zenmanage/agent-kit/issues)
