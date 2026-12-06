# Zenmanage plugin for Antigravity

Manage [Zenmanage](https://zenmanage.com) feature flags from Google Antigravity. The plugin brings two things:

- **A connection** to the Zenmanage MCP server at `https://mcp.zenmanage.com/mcp`, so the agent can read and change your flags.
- **A skill** that tells the agent how flags, targets and rollouts fit together, and to ask you before it changes what an environment serves.

You need a Zenmanage account on a paid plan.

## Antigravity CLI

```bash
agy plugin install https://github.com/zenmanage/agent-kit
```

If you installed the [Gemini CLI extension](../gemini/README.md) before you moved, `agy plugin import gemini` brings it across instead.

To get later changes, run the install command again.

## Antigravity app and IDE

Without the CLI, put this repository in Antigravity's plugin folder:

```bash
git clone https://github.com/zenmanage/agent-kit ~/.gemini/config/plugins/zenmanage
```

To get later changes, run `git -C ~/.gemini/config/plugins/zenmanage pull`.

## Sign in

You connect by signing in to Zenmanage. There's no token to create or paste.

- **In the CLI**, run `agy`, open `/plugin`, expand **zenmanage** under **Installed** and choose **Sign in**.
- **In the app**, open **Customizations → Installed** and choose **Authenticate** under the `zenmanage` MCP server.

Your browser opens Zenmanage, you check the address you'll be sent back to, and you choose **Allow**. If Antigravity then shows you a code, paste it back into Antigravity. The agent can then do what your account can do. See and revoke your connections under **Profile → App connections**.

The skill guides the agent, but it doesn't limit what a connection can do. To set real limits, [use a Management API token](#use-a-token-instead) with only the scopes you need, and turn on typed confirmation for the environments that matter.

## Approvals

By default, Antigravity asks before it runs an MCP tool. An allow rule, the Turbo permission preset or `--dangerously-skip-permissions` stops it asking.

## If you added the server before

Antigravity keeps a plugin's server apart from your own entries, so an entry you added with `agy mcp add` or in `mcp_config.json` doesn't replace the plugin's connection. Keep one of the two. To remove your entry:

```bash
agy mcp remove zenmanage
```

## Use a token instead

For a connection that's shared or runs unattended, or to limit what the agent can do, use a Management API token (`mgt_...`). You choose its scopes, projects and environments. Owners and admins create one under **Account Settings → Management API Tokens**.

The plugin's own connection only signs in, and it would stay beside your token's, without the token's limits. So don't install the plugin. If you already have, remove it with `agy plugin uninstall zenmanage`. Then add the server yourself. Read the token into a variable first, so it doesn't end up in your shell history. Paste the token when the cursor stops and press Enter. Nothing shows as you type. The command saves it in `~/.gemini/config/mcp_config.json`, so keep that file private.

```bash
read -rs ZENMANAGE_TOKEN
agy mcp add --header "Authorization: Bearer $ZENMANAGE_TOKEN" zenmanage https://mcp.zenmanage.com/mcp
unset ZENMANAGE_TOKEN
```

For the guidance, copy [the `skills/zenmanage` folder](../skills/zenmanage) into `~/.gemini/config/skills/`.

Personal access tokens (`pat_...`) no longer work. If your own entry for the server still sends one, remove it and sign in.

## Try it

- "What does the `new-checkout` flag serve in production?"
- "Add a boolean flag called `dark-mode` to the web project."
- "Roll the new value out to 10% of staging."

## Help

- [MCP server setup guide and tool reference](https://zenmanage.com/developers/reference/mcp-server)
- [Report a problem](https://github.com/zenmanage/agent-kit/issues)
