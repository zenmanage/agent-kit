# Zenmanage for Kilo Code

Manage [Zenmanage](https://zenmanage.com) feature flags from Kilo Code, in VS Code, JetBrains and the Kilo CLI. You add two things:

- **A connection** to the Zenmanage MCP server at `https://mcp.zenmanage.com/mcp`, so the agent can read and change your flags.
- **A skill** that tells the agent how flags, targets and rollouts fit together, and to ask you before it changes what an environment serves.

You need a Zenmanage account on a paid plan.

Kilo Code reads one config file for all of its surfaces, so the steps are the same in the extension and the CLI.

## Add the connection

Put this in `.kilo/kilo.json` to share it with your team in one project, or in `~/.config/kilo/kilo.json` to have it in every project:

```json
{
  "mcp": {
    "zenmanage": {
      "type": "remote",
      "url": "https://mcp.zenmanage.com/mcp"
    }
  }
}
```

If the file already has an `mcp` object, add the `zenmanage` entry to it.

In the extension, you can also open **Settings → MCP**, choose **Add Server**, then **Remote (HTTP)**, and enter the URL.

## Sign in

You connect by signing in to Zenmanage. There's no token to create or paste. Kilo notices the server asks for sign-in and starts the flow itself.

- **In the extension**, choose the notification that offers to sign in, or find `zenmanage` under **Settings → Agent Behaviour → MCP Servers**. It shows `needs_auth` until you do.
- **In the CLI**, run `kilo mcp auth zenmanage`. `kilo mcp list` shows where the connection stands.

Your browser opens Zenmanage, you check the address you'll be sent back to, and you choose **Allow**. The agent can then do what your account can do. See and revoke your connections under **Profile → App connections**.

The skill guides the agent, but it doesn't limit what a connection can do. To set real limits, [use a Management API token](#use-a-token-instead) with only the scopes you need, and turn on typed confirmation for the environments that matter.

## Add the skill

The skill is the [`dist/skill/zenmanage`](../dist/skill/zenmanage) folder. Kilo finds skills in `~/.kilo/skills/` for every project, or in `.kilo/skills/` for one project, and loads one only when your request is about Zenmanage.

```bash
git clone --depth 1 https://github.com/zenmanage/agent-kit.git /tmp/zenmanage-agent-kit
mkdir -p ~/.kilo/skills
cp -R /tmp/zenmanage-agent-kit/dist/skill/zenmanage ~/.kilo/skills/zenmanage
```

To check it, run `kilo debug skill` and look for `zenmanage`. To update it, copy the folder again.

To give one repository the guidance without a skill, paste [`dist/agents/AGENTS.snippet.md`](../dist/agents/AGENTS.snippet.md) into its `AGENTS.md`.

## Approvals

Kilo checks every MCP tool against your `permission` rules, named `zenmanage_` followed by the tool name. The last rule that matches wins, so put the broad rule first. This allows the read-only tools and asks about the rest:

```json
{
  "permission": {
    "zenmanage_*": "ask",
    "zenmanage_list_*": "allow",
    "zenmanage_get_*": "allow",
    "zenmanage_evaluate_flag": "allow"
  }
}
```

Don't allow the whole server. Publishing and deleting are the calls you want to be asked about.

## Use a token instead

For a connection that's shared or runs unattended, or to limit what the agent can do, use a Management API token (`mgt_...`). You choose its scopes, projects and environments. Owners and admins create one under **Account Settings → Management API Tokens**.

Put the entry in `~/.config/kilo/kilo.json`, with the token read from an environment variable so the file holds no secret:

```json
{
  "mcp": {
    "zenmanage": {
      "type": "remote",
      "url": "https://mcp.zenmanage.com/mcp",
      "headers": {
        "Authorization": "Bearer {env:ZENMANAGE_TOKEN}"
      }
    }
  }
}
```

Set `ZENMANAGE_TOKEN` wherever Kilo starts. It has to be the global file: Kilo ignores `{env:...}` in a project's `kilo.json`, so that a repository you open can't read your environment, and the server would be dropped without an error.

Personal access tokens (`pat_...`) no longer work. If your own entry for the server still sends one, replace it with the entry above, or remove the header and sign in.

## The marketplace entry

[`MCP.yaml`](MCP.yaml) is the entry for the [Kilo Marketplace](https://github.com/Kilo-Org/kilo-marketplace). It adds the connection and the skill together.

## Roo Code and Cline

Roo Code was shut down on 15 May 2026, so there's no package for it. [Cline](../cline/README.md) has its own readme.

## Try it

- "What does the `new-checkout` flag serve in production?"
- "Add a boolean flag called `dark-mode` to the web project."
- "Roll the new value out to 10% of staging."

## Help

- [MCP server setup guide and tool reference](https://zenmanage.com/developers/reference/mcp-server)
- [Report a problem](https://github.com/zenmanage/agent-kit/issues)
