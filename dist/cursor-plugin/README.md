<!-- Generated from guidance/ by scripts/build.mjs. Edit the source, not this file. -->

# Zenmanage plugin for Cursor

Manage [Zenmanage](https://zenmanage.com) feature flags from Cursor. The plugin brings two things:

- **A connection** to the Zenmanage MCP server at `https://mcp.zenmanage.com/mcp`, so the agent can read and change your flags.
- **A skill** that tells the agent how flags, targets and rollouts fit together, and to ask you before it changes what an environment serves.

You need a Zenmanage account on a paid plan.

## Sign in

You connect by signing in to Zenmanage. There's no token to create or paste. When Cursor asks you to authenticate the `zenmanage` server, your browser opens Zenmanage, you check the address you'll be sent back to, and you choose **Allow**. The agent can then do what your account can do. See and revoke your connections under **Profile → App connections**.

The skill guides the agent, but it doesn't limit what a connection can do. To set real limits, [use a Management API token](#use-a-token-instead) with only the scopes you need, and turn on typed confirmation for the environments that matter.

## If you added the server before

If you added Zenmanage with an **Add to Cursor** button or in your own `mcp.json`, you now have the server twice. Remove your own entry, or turn one of the two off under **Customize**.

## Use a token instead

For a connection that's shared or runs unattended, or to limit what the agent can do, use a Management API token (`mgt_...`). You choose its scopes, projects and environments. Owners and admins create one under **Account Settings → Management API Tokens**.

The plugin's own connection only signs in. To use a token, add the server to `~/.cursor/mcp.json` yourself, and keep the token in an environment variable:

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

Then turn off the plugin's `zenmanage` server under **Customize**, so the agent only has the access your token gives. The skill still works.

Personal access tokens (`pat_...`) no longer work. If your own entry for the server still sends one, remove it and sign in.

## Try it

- "What does the `new-checkout` flag serve in production?"
- "Add a boolean flag called `dark-mode` to the web project."
- "Roll the new value out to 10% of staging."

## Help

- [MCP server setup guide and tool reference](https://zenmanage.com/developers/reference/mcp-server)
- [Report a problem](https://github.com/zenmanage/agent-kit/issues)
