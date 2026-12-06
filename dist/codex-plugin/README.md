<!-- Generated from guidance/ by scripts/build.mjs. Edit the source, not this file. -->

# Zenmanage plugin for Codex

Manage [Zenmanage](https://zenmanage.com) feature flags from OpenAI Codex. The plugin brings two things:

- **A connection** to the Zenmanage MCP server at `https://mcp.zenmanage.com/mcp`, so Codex can read and change your flags.
- **A skill** that tells Codex how flags, targets and rollouts fit together, and to ask you before it changes what an environment serves.

You need a Zenmanage account on a paid plan.

## Codex CLI

Add the marketplace, then install the plugin:

```bash
codex plugin marketplace add zenmanage/agent-kit
```

```bash
codex plugin add zenmanage@zenmanage
```

Then sign in:

```bash
codex mcp login zenmanage
```

To get later changes to the plugin, run `codex plugin marketplace upgrade zenmanage`.

## IDE extension and other places

The Codex IDE extension doesn't support plugins. To add the connection and the guidance there, see [the Codex section of the agent kit](https://github.com/zenmanage/agent-kit#codex).

## Sign in

You connect by signing in to Zenmanage. There's no token to create or paste. Your browser opens Zenmanage, you check the address you'll be sent back to, and you choose **Allow**. Codex can then do what your account can do. See and revoke your connections under **Profile → App connections**.

The skill guides Codex, but it doesn't limit what a connection can do. To set real limits, [use a Management API token](#use-a-token-instead) with only the scopes you need, and turn on typed confirmation for the environments that matter.

## Approvals

By default, Codex asks before it runs a Zenmanage tool that isn't read-only, and lets you stop it asking. To be asked every time, add this to `~/.codex/config.toml`:

```toml
[plugins."zenmanage@zenmanage".mcp_servers.zenmanage]
default_tools_approval_mode = "writes"
```

If you run Codex with both approvals and the sandbox turned off, it runs every tool without asking.

## If you added the server before

Your own `zenmanage` entry in `config.toml`, from `codex mcp add` or by hand, is used in place of the plugin's connection. The skill still works. To use the plugin's connection, remove your entry:

```bash
codex mcp remove zenmanage
```

## Use a token instead

For a connection that's shared or runs unattended, or to limit what Codex can do, use a Management API token (`mgt_...`). You choose its scopes, projects and environments. Owners and admins create one under **Account Settings → Management API Tokens**.

The plugin's own connection only signs in. To use a token, add the server to `~/.codex/config.toml` yourself, and keep the token in an environment variable:

```toml
[mcp_servers.zenmanage]
url = "https://mcp.zenmanage.com/mcp"
bearer_token_env_var = "ZENMANAGE_TOKEN"
```

Codex uses your entry in place of the plugin's, and the skill still works. Set `ZENMANAGE_TOKEN` wherever Codex starts. To be asked every time with this entry, put `default_tools_approval_mode = "writes"` in it.

Personal access tokens (`pat_...`) no longer work. If your own entry for the server still sends one, remove it and sign in.

## Try it

- "What does the `new-checkout` flag serve in production?"
- "Add a boolean flag called `dark-mode` to the web project."
- "Roll the new value out to 10% of staging."

## Help

- [MCP server setup guide and tool reference](https://zenmanage.com/developers/reference/mcp-server)
- [Report a problem](https://github.com/zenmanage/agent-kit/issues)
