<!-- Generated from guidance/ by scripts/build.mjs. Edit the source, not this file. -->

# Zenmanage plugin for GitHub Copilot

Manage [Zenmanage](https://zenmanage.com) feature flags from GitHub Copilot. The plugin brings two things:

- **A connection** to the Zenmanage MCP server at `https://mcp.zenmanage.com/mcp`, so Copilot can read and change your flags.
- **A skill** that tells Copilot how flags, targets and rollouts fit together, and to ask you before it changes what an environment serves.

You need a Zenmanage account on a paid plan. On Copilot Business or Enterprise, your organization also has to allow the **MCP servers in Copilot** policy.

## Copilot CLI

Add the marketplace, then install the plugin:

```bash
copilot plugin marketplace add zenmanage/agent-kit
```

```bash
copilot plugin install zenmanage@zenmanage
```

## VS Code

Run **Chat: Install Plugin from Source** from the Command Palette and enter `zenmanage/agent-kit`.

## Other places

The plugin isn't how you set up Copilot in JetBrains IDEs, or Copilot cloud agent and code review on GitHub.com. See [the GitHub Copilot section of the agent kit](https://github.com/zenmanage/agent-kit#github-copilot).

## Sign in

You connect by signing in to Zenmanage. There's no token to create or paste. When Copilot asks you to authenticate the `zenmanage` server, your browser opens Zenmanage, you check the address you'll be sent back to, and you choose **Allow**. Copilot can then do what your account can do. See and revoke your connections under **Profile → App connections**.

The skill guides Copilot, but it doesn't limit what a connection can do. To set real limits, [use a Management API token](#use-a-token-instead) with only the scopes you need, and turn on typed confirmation for the environments that matter.

## If you added the server before

If you added Zenmanage with an **Add to VS Code** button, `copilot mcp add` or your own config file, remove that entry or don't install the plugin. One connection is enough.

This matters most for a token. If you have both, Copilot CLI uses the plugin's connection and passes over your own `zenmanage` entry, so the token's limits don't apply. To remove the plugin, run `copilot plugin uninstall zenmanage`.

## Use a token instead

For a connection that's shared or runs unattended, or to limit what Copilot can do, use a Management API token (`mgt_...`). You choose its scopes, projects and environments. Owners and admins create one under **Account Settings → Management API Tokens**.

The plugin's own connection only signs in. To use a token, don't install the plugin. Add the server yourself, for example in Copilot CLI.

Read the token into a variable first, so it doesn't end up in your shell history. Paste the token when the cursor stops and press Enter. Nothing shows as you type. Your shell fills the variable in before the command runs, so Copilot CLI saves the token itself in `~/.copilot/mcp-config.json`. Keep that file private.

```bash
read -rs ZENMANAGE_TOKEN
copilot mcp add --transport http --header "Authorization: Bearer $ZENMANAGE_TOKEN" zenmanage https://mcp.zenmanage.com/mcp
unset ZENMANAGE_TOKEN
```

Then copy the plugin's `skills/zenmanage` folder to `~/.copilot/skills/`.

Personal access tokens (`pat_...`) no longer work. If your own entry for the server still sends one, remove it and sign in.

## Try it

- "What does the `new-checkout` flag serve in production?"
- "Add a boolean flag called `dark-mode` to the web project."
- "Roll the new value out to 10% of staging."

## Help

- [MCP server setup guide and tool reference](https://zenmanage.com/developers/reference/mcp-server)
- [Report a problem](https://github.com/zenmanage/agent-kit/issues)
