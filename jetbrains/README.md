# Zenmanage for JetBrains AI Assistant and Junie

Manage [Zenmanage](https://zenmanage.com) feature flags from Junie and JetBrains AI Assistant, in IntelliJ IDEA, WebStorm, PhpStorm, PyCharm, GoLand, Rider and the other JetBrains IDEs. You add two things:

- **A connection** to the Zenmanage MCP server at `https://mcp.zenmanage.com/mcp`, so the agent can read and change your flags.
- **A skill** that tells the agent how flags, targets and rollouts fit together, and to ask you before it changes what an environment serves.

You need a Zenmanage account on a paid plan.

## Why there's no plugin

JetBrains describes one way to add a hosted MCP server to each tool: a JSON entry in AI Assistant's settings, and a `mcp.json` file for Junie. It describes no plugin route for either, so there's no JetBrains Marketplace plugin to install, and nothing a plugin would add that the entry below doesn't.

## Add the connection to Junie

Junie reads its servers from `~/.junie/mcp/mcp.json` (every project) or `.junie/mcp/mcp.json` at the top of a project. Add the server to the one you want, or create it. The entry is [`mcp.json`](mcp.json):

```json
{
  "mcpServers": {
    "zenmanage": {
      "url": "https://mcp.zenmanage.com/mcp"
    }
  }
}
```

If the file already has an `mcpServers` object, add the `zenmanage` entry to it. The entry holds no secret, so it's safe to commit the project file for your team.

In Junie CLI you can add the server from the `/mcp` screen instead of editing the file. Junie in your IDE and Junie CLI read the same files.

## Sign in

You connect by signing in to Zenmanage. There's no token to create or paste. The server starts with the status **Authorization required**. In Junie CLI, run `/mcp`, select `zenmanage` and choose **Authorize**. In Junie in an IDE, and when you use Junie from AI Assistant, run `/mcp authorize zenmanage` in the chat while Junie is idle. Check that the status changes to **Active**.

Your browser opens Zenmanage, you check the address you'll be sent back to, and you choose **Allow**. Junie sends you back to a local address on your own machine (`http://localhost` and a port in 62345–62364), which Zenmanage accepts. The agent can then do what your account can do. See and revoke your connections under **Profile → App connections**.

Junie marks a project server as **Approval required** when it's new or changed after a `git pull`. Review the URL and choose **Approve**, then authorize it.

## Add the connection to AI Assistant

In your IDE, open **Settings → Tools → AI Assistant → Model Context Protocol (MCP)**, or type `/` in the AI Assistant chat and choose **Add Command**. Click **Add**, choose **HTTP**, paste this and click **OK**, then **Apply**:

```json
{
  "mcpServers": {
    "zenmanage": {
      "url": "https://mcp.zenmanage.com/mcp"
    }
  }
}
```

Choose **Server level** to make the server available in every project or only in the open one. The status column shows when it's connected, and the icon next to it lists the tools.

JetBrains' page for this screen shows only a `url` entry. It doesn't say whether AI Assistant signs you in to a server that asks for it, or whether it can send a header. If it doesn't offer to sign in, use the Junie connection above: Junie runs inside AI Assistant and reads its own `mcp.json`.

## Add the skill

The skill is the [`dist/skill/zenmanage`](../dist/skill/zenmanage) folder. Junie loads skills from `~/.junie/skills/` or `~/.agents/skills/` for every project, and from `.junie/skills/` or `.agents/skills/` in one project, and uses one only when your request is about Zenmanage.

```bash
git clone --depth 1 https://github.com/zenmanage/agent-kit.git /tmp/zenmanage-agent-kit
mkdir -p ~/.agents/skills
cp -R /tmp/zenmanage-agent-kit/dist/skill/zenmanage ~/.agents/skills/zenmanage
```

In Junie CLI, run `/skills` to check that `zenmanage` is listed. To update it, copy the folder again.

AI Assistant's own skills page lists Claude Agent and Codex as the agents that use skills, not Junie. To make the folder visible to those agents, open **Settings → Tools → AI Assistant → Skills**, click the **Skills Settings** button, choose **Manage Skill Directories** and add `~/.agents/skills` under **Global**.

To give one repository the guidance without a skill, paste [`dist/agents/AGENTS.snippet.md`](../dist/agents/AGENTS.snippet.md) into its `AGENTS.md`. Junie reads that file, and `.junie/AGENTS.md` and `~/.junie/AGENTS.md`, as guidelines for every task.

## Approvals

Junie CLI asks before it calls an MCP tool, unless you've turned on brave mode. Allow the read-only tools (`list_projects`, `list_environments`, `list_flags`, `get_flag`, `evaluate_flag`, `list_flag_values`, `list_targets`, `get_target`, `list_target_rules`, `list_segments`) and keep being asked about the rest, by adding a rule per tool to `~/.junie/allowlist.json`. The prefix is the server name, a colon and the tool name:

```json
{
  "defaultBehavior": "ask",
  "rules": {
    "mcpTools": {
      "rules": [
        { "prefix": "zenmanage:list_projects", "action": "allow" },
        { "prefix": "zenmanage:list_environments", "action": "allow" },
        { "prefix": "zenmanage:list_flags", "action": "allow" },
        { "prefix": "zenmanage:get_flag", "action": "allow" },
        { "prefix": "zenmanage:evaluate_flag", "action": "allow" },
        { "prefix": "zenmanage:list_flag_values", "action": "allow" },
        { "prefix": "zenmanage:list_targets", "action": "allow" },
        { "prefix": "zenmanage:get_target", "action": "allow" },
        { "prefix": "zenmanage:list_target_rules", "action": "allow" },
        { "prefix": "zenmanage:list_segments", "action": "allow" }
      ]
    }
  }
}
```

If the file already exists, add the `mcpTools` rules to it. Don't allow the whole server with `zenmanage:`, and don't turn on brave mode: publishing and deleting are the calls you want to be asked about.

The skill guides the agent, but it doesn't limit what a connection can do. To set real limits, [use a Management API token](#use-a-token-instead) with only the scopes you need, and turn on typed confirmation for the environments that matter.

## Use a token instead

For a connection that's shared or runs unattended, or to limit what the agent can do, use a Management API token (`mgt_...`). You choose its scopes, projects and environments. Owners and admins create one under **Account Settings → Management API Tokens**.

Add the header to the server entry in Junie's `mcp.json`:

```json
{
  "mcpServers": {
    "zenmanage": {
      "url": "https://mcp.zenmanage.com/mcp",
      "headers": {
        "Authorization": "Bearer mgt_your_token_here"
      }
    }
  }
}
```

The file holds the header as plain text, so use `~/.junie/mcp/mcp.json`, not a project file you commit. A server with an `Authorization` header doesn't ask you to sign in.

Personal access tokens (`pat_...`) no longer work. If your own entry for the server still sends one, replace it with the entry above and sign in.

## JetBrains Air

JetBrains Air shares its servers through `~/.jetbrains/mcp/mcp.json`. Add the same `zenmanage` entry under `mcpServers` there. For a hosted server, JetBrains says to give a `url`, add `headers` if you need them, and leave out `type`.

## Try it

- "What does the `new-checkout` flag serve in production?"
- "Add a boolean flag called `dark-mode` to the web project."
- "Roll the new value out to 10% of staging."

## Not tried

No JetBrains IDE or Junie was installed where this was written. The file locations, the entry format, the sign-in steps and the allowlist prefix come from JetBrains' documentation, not from a connection made in a running tool. The allowlist prefix is the least certain: JetBrains' example shows `server-name:` in front of a tool, and the per-tool form here follows from that. If something doesn't match what you see, [report a problem](https://github.com/zenmanage/agent-kit/issues).

## Help

- [MCP server setup guide and tool reference](https://zenmanage.com/developers/reference/mcp-server)
