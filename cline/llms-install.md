# Install Zenmanage in Cline

This file is for an AI agent, such as Cline, setting up the Zenmanage MCP server for a person. Zenmanage is a feature flag service. The server is hosted at `https://mcp.zenmanage.com/mcp`, so there is nothing to clone, build or run for it.

Do the three steps in order. Don't ask the person for a token or a key: they sign in with a browser.

## 1. Add the server

Add this entry to the `mcpServers` object in the MCP settings file (`cline_mcp_settings.json`). Keep any servers that are already there.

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

Rules for this entry:

- Keep `"type": "streamableHttp"`. Without it Cline uses the legacy SSE transport and the connection fails.
- Don't add a `headers` field. A header turns off the browser sign-in.
- Don't set `autoApprove`. The person decides which tools to approve.

If you can run commands and the Cline CLI is installed, this does the same thing:

```bash
cline mcp add zenmanage https://mcp.zenmanage.com/mcp --transport http --yes
```

## 2. Sign in

The server shows as needing sign-in until the person authorizes it. Tell them to choose **Authenticate** on the `zenmanage` server in the MCP Servers panel (in the CLI: `cline mcp`, then **Authorize OAuth**). Their browser opens Zenmanage, and they choose **Allow**. You can't do this step for them.

When it's done, the server shows its tools, such as `list_projects` and `list_flags`. If you call one and get an authorization error, ask the person to sign in again.

## 3. Add the skill

The skill tells you how Zenmanage flags, targets and rollouts fit together, and what to ask before changing production. Install it for every project:

```bash
git clone --depth 1 https://github.com/zenmanage/agent-kit.git /tmp/zenmanage-agent-kit
mkdir -p ~/.cline/skills
cp -R /tmp/zenmanage-agent-kit/dist/skill/zenmanage ~/.cline/skills/zenmanage
rm -rf /tmp/zenmanage-agent-kit
```

For one project only, copy it to `.cline/skills/zenmanage` in that project instead.

## Check it works

Call `list_projects`. It returns the projects the person's account can see. Don't call any tool that changes a flag as a test.

## Working rules once it's installed

- Ask before you change what any environment serves, production above all. A yes covers one change.
- Follow the skill. It lists the traps, such as editing a value that's being served and finishing a rollout.

More: [setup guide and tool reference](https://zenmanage.com/developers/reference/mcp-server), [readme for people](README.md).
