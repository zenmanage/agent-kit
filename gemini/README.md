# Zenmanage extension for Gemini CLI

Manage [Zenmanage](https://zenmanage.com) feature flags from Gemini CLI. The extension brings two things:

- **A connection** to the Zenmanage MCP server at `https://mcp.zenmanage.com/mcp`, so Gemini can read and change your flags.
- **A skill** that tells Gemini how flags, targets and rollouts fit together, and to ask you before it changes what an environment serves.

You need a Zenmanage account on a paid plan.

Gemini CLI now serves Gemini Code Assist Standard and Enterprise licenses and paid API keys. If you use a free or Google AI Pro or Ultra account, you're on Antigravity: use [the Antigravity plugin](../antigravity/README.md).

## Install

```bash
gemini extensions install https://github.com/zenmanage/agent-kit
```

## Sign in

You connect by signing in to Zenmanage. There's no token to create or paste. Start `gemini` and run:

```
/mcp auth zenmanage
```

Your browser opens Zenmanage, you check the address you'll be sent back to, and you choose **Allow**. Gemini can then do what your account can do. See and revoke your connections under **Profile → App connections**.

Signing in needs a browser on the same machine. Over SSH or in a container without one, [use a token](#use-a-token-instead).

## Update

```bash
gemini extensions update zenmanage
```

Gemini CLI shows what changed and asks you to confirm.

## Approvals

By default, Gemini CLI asks before it runs a Zenmanage tool. If you choose to always allow a tool or the server, it stops asking. With `--yolo`, it runs every tool without asking.

## If you added the server before

Your own `zenmanage` entry in `settings.json`, from `gemini mcp add` or by hand, is laid over the extension's connection, and your settings win. The skill still works. To use only the extension's connection, remove your entry:

```bash
gemini mcp remove --scope user zenmanage
```

If you added it to a single project, run `gemini mcp remove zenmanage` in that project.

## Use a token instead

For a connection that's shared or runs unattended, or to limit what Gemini can do, use a Management API token (`mgt_...`). You choose its scopes, projects and environments. Owners and admins create one under **Account Settings → Management API Tokens**.

Keep the extension installed, add this to `~/.gemini/settings.json`, and keep the token in an environment variable:

```json
{
  "mcpServers": {
    "zenmanage": {
      "url": "https://mcp.zenmanage.com/mcp",
      "type": "http",
      "headers": {
        "Authorization": "Bearer $ZENMANAGE_TOKEN"
      }
    }
  }
}
```

Set `ZENMANAGE_TOKEN` wherever Gemini starts. Your entry sends the token in place of signing in. `gemini mcp list` shows `(from zenmanage)` beside the server only when the extension's own connection is in use.

Personal access tokens (`pat_...`) no longer work. If your own entry for the server still sends one, remove it and sign in.

## Try it

- "What does the `new-checkout` flag serve in production?"
- "Add a boolean flag called `dark-mode` to the web project."
- "Roll the new value out to 10% of staging."

## Help

- [MCP server setup guide and tool reference](https://zenmanage.com/developers/reference/mcp-server)
- [Report a problem](https://github.com/zenmanage/agent-kit/issues)
