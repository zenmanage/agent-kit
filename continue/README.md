# Zenmanage for Continue

Manage [Zenmanage](https://zenmanage.com) feature flags from Continue's agent in VS Code and JetBrains. You add two things:

- **A connection** to the Zenmanage MCP server at `https://mcp.zenmanage.com/mcp`, so the agent can read and change your flags.
- **A skill** that tells the agent how flags, targets and rollouts fit together, and to ask you before it changes what an environment serves.

You need a Zenmanage account on a paid plan, and a Management API token.

## Why there's no hub block, and no sign-in

- **No hub block.** Continue has finished: its last release was in June 2026, and its repository is read-only. The hub's sign-in was retired with that release, and `hub.continue.dev` didn't resolve when this was written. A block there would reach no one, so the connection is a file you keep yourself.
- **No sign-in with your account.** Continue runs its OAuth flow only for servers that use the `sse` transport, and the Zenmanage server uses Streamable HTTP. Continue sends a token as a bearer header, so you connect with a Management API token.

## Create a token

Owners and admins create a Management API token (`mgt_...`) under **Account Settings → Management API Tokens**. You choose its scopes, projects and environments. Give it only what the agent needs: `projects:read` and `flags:read` to look, `flags:write`, `targets:write` and `config:write` to change things.

Put the token where Continue reads secrets, in `~/.continue/.env` (or `.continue/.env` in one project, kept out of version control):

```bash
ZENMANAGE_TOKEN=mgt_your_token_here
```

Continue's IDE extensions don't read your shell's environment, so a variable you `export` isn't enough.

## Add the connection

For one project, copy [`zenmanage.yaml`](zenmanage.yaml) to `.continue/mcpServers/zenmanage.yaml` at the top of the workspace:

```yaml
name: Zenmanage
version: 0.0.1
schema: v1
mcpServers:
  - name: Zenmanage
    type: streamable-http
    url: https://mcp.zenmanage.com/mcp
    apiKey: ${{ secrets.ZENMANAGE_TOKEN }}
```

For every project, add the entry under `mcpServers` in `~/.continue/config.yaml` instead:

```yaml
mcpServers:
  - name: Zenmanage
    type: streamable-http
    url: https://mcp.zenmanage.com/mcp
    apiKey: ${{ secrets.ZENMANAGE_TOKEN }}
```

`apiKey` is sent as `Authorization: Bearer <token>`. Continue only uses MCP tools in **agent mode**, so switch the chat to Agent. Open the tools menu in the input bar to check that the `Zenmanage` tools are listed.

JetBrains uses the same files. Continue itself now recommends its CLI over the JetBrains plugin.

## Add the skill

The skill is the [`dist/skill/zenmanage`](../dist/skill/zenmanage) folder. Continue loads a skill from `~/.continue/skills/` for every project, or from `.continue/skills/` or `.claude/skills/` in one workspace, and uses it when your request is about Zenmanage.

```bash
git clone --depth 1 https://github.com/zenmanage/agent-kit.git /tmp/zenmanage-agent-kit
mkdir -p ~/.continue/skills
cp -R /tmp/zenmanage-agent-kit/dist/skill/zenmanage ~/.continue/skills/zenmanage
```

To update it, copy the folder again.

To give one repository the guidance without a skill, paste [`dist/agents/AGENTS.snippet.md`](../dist/agents/AGENTS.snippet.md) into its `AGENTS.md`. Continue reads `AGENTS.md`, `AGENT.md` and `CLAUDE.md` at the workspace root as rules.

## Approvals

Continue asks before the agent calls a tool: its default policy is **Ask First**. In agent mode, open the tools menu in the input bar and click the policy next to a tool to change it. Set the read-only tools (`list_projects`, `list_environments`, `list_flags`, `get_flag`, `evaluate_flag`, `list_flag_values`, `list_targets`, `get_target`, `list_target_rules`, `list_segments`) to **Automatic**, and leave the rest on **Ask First**.

Continue keeps these choices on your machine, not in a config file, so they can't be shared with a team. Don't set a tool that publishes or deletes to **Automatic**.

The skill guides the agent, but it doesn't limit what a token can do. To set real limits, scope the token, and turn on typed confirmation for the environments that matter.

## Try it

- "What does the `new-checkout` flag serve in production?"
- "Add a boolean flag called `dark-mode` to the web project."
- "Roll the new value out to 10% of staging."

## Not tried

Continue wasn't installed where this was written. The file format, the secret lookup and the skill folders come from Continue's source and docs, and `zenmanage.yaml` passes Continue's own config schema, but a connection from a running Continue hasn't been made. If something here doesn't match what you see, [report a problem](https://github.com/zenmanage/agent-kit/issues).

## Help

- [MCP server setup guide and tool reference](https://zenmanage.com/developers/reference/mcp-server)
