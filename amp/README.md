# Zenmanage for Amp

Manage [Zenmanage](https://zenmanage.com) feature flags from [Amp](https://ampcode.com). You add two things:

- **A connection** to the Zenmanage MCP server at `https://mcp.zenmanage.com/mcp`, so the agent can read and change your flags.
- **Guidance** that tells the agent how flags, targets and rollouts fit together, and to ask you before it changes what an environment serves.

You need a Zenmanage account on a paid plan.

Amp has no plugin or marketplace for these, but a skill can carry its own MCP server. This kit's Amp skill is the [`dist/amp-skill/zenmanage`](../dist/amp-skill/zenmanage) folder: the guidance, plus an `mcp.json` file that connects the server. Amp connects to the server when it finds the skill, and shows the Zenmanage tools to the agent only once the skill is loaded, so they take up no room in conversations that have nothing to do with flags.

## Install the skill

Copy the folder into Amp's skills folder: `~/.config/agents/skills/` for every project, or `.agents/skills/` in one repository.

```bash
git clone --depth 1 https://github.com/zenmanage/agent-kit.git /tmp/zenmanage-agent-kit
mkdir -p ~/.config/agents/skills
cp -R /tmp/zenmanage-agent-kit/dist/amp-skill/zenmanage ~/.config/agents/skills/zenmanage
```

Start Amp and ask about a flag, for example "What does the `new-checkout` flag serve in production?". Run `amp skill list` to check that Amp found `zenmanage`.

To get later changes, run the commands again. The folder name has to stay `zenmanage`, because Amp expects it to match the skill's name.

## Sign in

You connect by signing in to Zenmanage. There's no token to create or paste. Amp opens your browser the first time it needs the server. Check the address you'll be sent back to and choose **Allow**. The agent can then do what your account can do. See and revoke your connections under **Profile → App connections**.

Amp sends you back to `http://localhost:8976/oauth/callback`, an address on your own machine, which Zenmanage accepts. Amp registers itself with Zenmanage, so there's no client to set up.

If Amp doesn't open the browser, or says the server needs signing in, run:

```bash
amp mcp oauth login zenmanage --server-url https://mcp.zenmanage.com/mcp
```

The skill guides the agent, but it doesn't limit what a connection can do. To set real limits, [use a Management API token](#use-a-token-instead) with only the scopes you need, and turn on typed confirmation for the environments that matter.

## Add the connection without the skill

If you only want the connection, add the server to Amp's settings. In a terminal:

```bash
amp mcp add zenmanage https://mcp.zenmanage.com/mcp
```

Or add it to `~/.config/amp/settings.json` yourself:

```json
{
  "amp.mcpServers": {
    "zenmanage": {
      "url": "https://mcp.zenmanage.com/mcp"
    }
  }
}
```

Then run `amp mcp doctor` to check that `zenmanage` is connected. This connection puts the Zenmanage tools in every conversation. If you also install the skill, Amp uses your settings entry, because it takes the place of the skill's entry with the same name.

A server in a repository's `.amp/settings.json` runs only after you approve it with `amp mcp approve zenmanage`. A server in your own settings doesn't need approval.

## Guidance without the skill

Amp reads `AGENTS.md`. To give a repository the guidance, paste [`dist/agents/AGENTS.snippet.md`](../dist/agents/AGENTS.snippet.md) into its `AGENTS.md`. It carries the essentials and links to the rest. To replace it later, replace everything between its two marker comments.

## Use a token instead

For a connection that's shared or runs unattended, or to limit what the agent can do, use a Management API token (`mgt_...`). You choose its scopes, projects and environments. Owners and admins create one under **Account Settings → Management API Tokens**.

Add the server to your settings with the token read from an environment variable, so the file holds no secret. Amp replaces `${ZENMANAGE_TOKEN}` with the variable's value:

```json
{
  "amp.mcpServers": {
    "zenmanage": {
      "url": "https://mcp.zenmanage.com/mcp",
      "headers": {
        "Authorization": "Bearer ${ZENMANAGE_TOKEN}"
      }
    }
  }
}
```

Export `ZENMANAGE_TOKEN` in your shell before you start Amp. A server with that header doesn't ask you to sign in. Amp uses this entry instead of the skill's, so you can keep the skill for the guidance.

Personal access tokens (`pat_...`) no longer work. If your own entry for the server still sends one, replace it with one of the entries above.

## Approvals

Amp doesn't ask before it runs a tool unless you set it up to. The guidance tells the agent to ask you before it changes what an environment serves, but an agent can ignore guidance. For a hard limit, use a token with only the scopes you need, and turn on typed confirmation for production.

## Try it

- "What does the `new-checkout` flag serve in production?"
- "Add a boolean flag called `dark-mode` to the web project."
- "Roll the new value out to 10% of staging."

## Not tried

Amp wasn't installed where this was written. The file locations, the `mcp.json` format and the sign-in address come from Amp's documentation, not from a connection made in a running Amp. These are the least certain:

- Whether Amp signs in to a server that a skill brings with it, as it does for one in settings. If it doesn't, run the `amp mcp oauth login` command above, or use the connection without the skill.
- Whether Amp exposes every tool when `includeTools` is `["*"]`. The documentation says only that the list chooses which tools are exposed.
- Whether the Amp editor extensions read the same skills folder as the CLI. The documentation describes only the CLI.
- Whether `amp skill add` accepts this repository, or a folder of it. The documentation names no examples, so the steps above copy the folder instead.

If something doesn't match what you see, [report a problem](https://github.com/zenmanage/agent-kit/issues).

## Help

- [MCP server setup guide and tool reference](https://zenmanage.com/developers/reference/mcp-server)
