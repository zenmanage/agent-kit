<!-- Generated from guidance/ by scripts/build.mjs. Edit the source, not this file. -->

# Zenmanage for Kiro and Amazon Q Developer

Manage [Zenmanage](https://zenmanage.com) feature flags from Kiro and Amazon Q Developer. You add two things:

- **A connection** to the Zenmanage MCP server at `https://mcp.zenmanage.com/mcp`, so the agent can read and change your flags.
- **Guidance** that tells the agent how flags, targets and rollouts fit together, and to ask you before it changes what an environment serves.

You need a Zenmanage account on a paid plan.

For Kiro, both come in one package: a Kiro power, which is the folder [`dist/kiro-power`](../dist/kiro-power). Amazon Q Developer has no equivalent, so you add the connection in its settings.

## Kiro IDE

1. Open the Powers panel (the ghost with the lightning bolt) and choose **Add Custom Power**.
2. Choose **Import power from a repository URL**, paste this and choose **Install**:

   ```text
   https://github.com/zenmanage/agent-kit/tree/main/dist/kiro-power
   ```

3. Ask Kiro about a flag, for example "What does the `new-checkout` flag serve in production?". The power activates when your message mentions feature flags, rollouts, targeting or Zenmanage, and Kiro then loads the connection and the skill.

To get later changes, open the power in the Powers panel and choose **Check for updates**.

Kiro IDE older than 1.4.236 names the second option **Import power from GitHub**. If Kiro lists no Zenmanage tools, check that the MCP support setting is on: open **Settings** and search for "MCP".

## Kiro CLI

Powers work in Kiro CLI V3. Clone this repository and install the power from its folder:

```bash
git clone --depth 1 https://github.com/zenmanage/agent-kit.git /tmp/zenmanage-agent-kit
kiro-cli powers install /tmp/zenmanage-agent-kit/dist/kiro-power
```

Inside a chat, `/powers install <path>` does the same. To update, install again from a fresh clone.

## Sign in

You connect by signing in to Zenmanage. There's no token to create or paste. The first time Kiro uses the server, it opens your browser. Check the address you'll be sent back to and choose **Allow**. The agent can then do what your account can do. See and revoke your connections under **Profile → App connections**.

Kiro registers itself with Zenmanage and sends you back to a local address on your own machine (`http://localhost`, a free port and `/oauth/callback`), which Zenmanage accepts. If a token expires, Kiro asks you to sign in again. In Kiro CLI, `/mcp auth` forces it.

The skill guides the agent, but it doesn't limit what a connection can do. To set real limits, [use a Management API token](#use-a-token-instead) with only the scopes you need, and turn on typed confirmation for the environments that matter.

## Add the connection without the power

If you only want the connection, add it to `~/.kiro/settings/mcp.json` (every workspace) or `.kiro/settings/mcp.json` (one workspace). Kiro IDE and Kiro CLI read the same files:

```json
{
  "mcpServers": {
    "zenmanage": {
      "url": "https://mcp.zenmanage.com/mcp"
    }
  }
}
```

Or use [Add to Kiro](https://kiro.dev/launch/mcp/add?name=zenmanage&config=%7B%22url%22%3A%22https%3A%2F%2Fmcp.zenmanage.com%2Fmcp%22%7D) in Kiro IDE, or this command in a terminal:

```bash
kiro-cli mcp add --name zenmanage --url https://mcp.zenmanage.com/mcp --scope global
```

Save the file and Kiro reconnects. In Kiro CLI, run `/mcp` to check that `zenmanage` is connected.

Don't install the power as well. Kiro would then have two connections to the same server: the power's, named `power-zenmanage-zenmanage`, and yours.

For the guidance, copy the [`dist/skill/zenmanage`](../dist/skill/zenmanage) folder into `~/.kiro/skills/` (every workspace) or `.kiro/skills/` (one workspace). Kiro CLI also reads `~/.agents/skills/` from 3.7.1.

```bash
git clone --depth 1 https://github.com/zenmanage/agent-kit.git /tmp/zenmanage-agent-kit
mkdir -p ~/.kiro/skills
cp -R /tmp/zenmanage-agent-kit/dist/skill/zenmanage ~/.kiro/skills/zenmanage
```

A custom agent loads no skills by default. Add `"skill://~/.kiro/skills/zenmanage/SKILL.md"` to its `resources`.

## Approvals

Kiro asks before it calls an MCP tool, including a tool from a power. To stop it asking about the read-only tools and keep it asking about the rest, use the connection from [the section above](#add-the-connection-without-the-power) with `autoApprove`:

```json
{
  "mcpServers": {
    "zenmanage": {
      "url": "https://mcp.zenmanage.com/mcp",
      "autoApprove": [
        "list_projects",
        "list_environments",
        "list_flags",
        "get_flag",
        "evaluate_flag",
        "list_flag_values",
        "list_targets",
        "get_target",
        "list_target_rules",
        "list_segments"
      ]
    }
  }
}
```

Don't use `"*"`: publishing and deleting are the calls you want to be asked about.

## Use a token instead

For a connection that's shared or runs unattended, or to limit what the agent can do, use a Management API token (`mgt_...`). You choose its scopes, projects and environments. Owners and admins create one under **Account Settings → Management API Tokens**.

The power's own connection only signs in, so don't install the power. Add the server yourself, with the token read from an environment variable so the file holds no secret:

```json
{
  "mcpServers": {
    "zenmanage": {
      "url": "https://mcp.zenmanage.com/mcp",
      "headers": {
        "Authorization": "Bearer ${ZENMANAGE_TOKEN}"
      }
    }
  }
}
```

In Kiro CLI, export `ZENMANAGE_TOKEN` in your shell before you start it. Kiro doesn't load a project `.env` file. In Kiro IDE, Kiro asks you to approve the variable the first time. You can also add it under **Settings → Mcp Approved Env Vars**.

Personal access tokens (`pat_...`) no longer work. If your own entry for the server still sends one, replace it with one of the entries above.

## Amazon Q Developer

Amazon Q Developer CLI is now Kiro CLI, and it keeps working with your Q Developer Pro subscription. Follow the Kiro CLI steps above.

For the Amazon Q Developer extensions in VS Code, JetBrains IDEs, Visual Studio and Eclipse, add the connection in the extension:

1. Open the Amazon Q panel and its **Chat** tab.
2. Choose the tools icon, then the plus (**+**) symbol.
3. Choose the scope: global for every project, or local for the open one.
4. Set the name to `zenmanage`, the transport to `http` and the URL to `https://mcp.zenmanage.com/mcp`. Leave the headers empty.
5. Save. Amazon Q opens your browser so you can sign in to Zenmanage. Check the address you'll be sent back to and choose **Allow**.

To manage the server later, open the **MCP Servers** panel. Each tool there can be set to **Ask**, **Always allow** or **Deny**. Set the read-only tools (`list_projects`, `list_environments`, `list_flags`, `get_flag`, `evaluate_flag`, `list_flag_values`, `list_targets`, `get_target`, `list_target_rules`, `list_segments`) to **Always allow** and leave the rest on **Ask**.

To use a Management API token instead, add `Authorization` with the value `Bearer mgt_your_token_here` under the headers. A server with that header doesn't ask you to sign in.

Amazon Q's documentation describes no skills and no plugins that a third party can ship. For the guidance, copy [`dist/rules/zenmanage.md`](../dist/rules/zenmanage.md) to `.amazonq/rules/zenmanage.md` in a project. Amazon Q reads rules from that folder.

## Try it

- "What does the `new-checkout` flag serve in production?"
- "Add a boolean flag called `dark-mode` to the web project."
- "Roll the new value out to 10% of staging."

## Not tried

No Kiro or Amazon Q Developer was installed where this was written. The file locations, the power's layout, the entry formats and the setup steps come from Kiro's and AWS's documentation, not from a connection made in a running tool. These are the least certain:

- Whether Kiro signs in to a server that a power brings with it, as it does for one in `mcp.json`. If it doesn't, use the connection without the power.
- Whether Amazon Q's sign-in sends you back to an address Zenmanage accepts. Kiro's does.
- That Amazon Q reads `.amazonq/rules` in its extensions, which its CLI documentation names.
- Kiro Web and Kiro Mobile, which this doesn't cover.

If something doesn't match what you see, [report a problem](https://github.com/zenmanage/agent-kit/issues).

## Help

- [MCP server setup guide and tool reference](https://zenmanage.com/developers/reference/mcp-server)
