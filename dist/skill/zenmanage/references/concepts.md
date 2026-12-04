<!-- Generated from guidance/ by scripts/build.mjs. Edit the source, not this file. -->

# How flags, targets and rollouts work

## Flags and values

| Type | Values a new flag starts with | Served at first |
| --- | --- | --- |
| `boolean` | `true`, `false` | `false` |
| `number` | `1`, `0` | `0` |
| `string` | `Hello, world!`, empty string | empty string |
| `json` | `{"enabled": true}`, `{}` | `{}` |

For `string`, `number` and `json` flags the starting values are placeholders. Add the real ones with `create_flag_value`.

- Flag key: lowercase letters, digits, `-` and `_`, starting with a letter or digit, 50 characters at most.
- Flag name: 100 characters at most. Description: 200 at most. The API rejects longer text even where a tool's schema allows it.
- The **default value** (`set_default_flag_value`) is what new environments start with. To change what an existing environment serves, publish a target.
- A value can't be deleted (`delete_flag_value`) while it's published, used by a rule or set as the default.
- `update_flag` changes a flag's name, description, permanence and which SDKs can see it. Send the current description with it; the tool says leaving it out clears it.

## Targets

| Status | Meaning |
| --- | --- |
| `draft` | Being edited. Serves nothing. |
| `scheduled` | Will be published at its `scheduled_at` time. |
| `published` | Live. |
| `expired` | Replaced by a later publish. |

- `create_target` copies the published target, rules included, into a new draft.
- `update_target`, the rule tools and `initialize_target_rollout` work on drafts. A published target's rules can't be edited.
- An environment with `comments_required` needs a `comment` on `publish_target`.

## Rules

- Rules are checked in order. The first match wins. If none match, the target's base value is served.
- Each rule has one condition and serves one value. A target holds up to 50 rules, and a condition up to 100 values.

| `selector` | `values` | `comparer` |
| --- | --- | --- |
| `attribute` (name it in `sub_selector`) | Values to compare against | `equal`, `notequal`, `in`, `notin`, `gt`, `gte`, `lt`, `lte`, `isnull`, `notnull`, `contains`, `notcontains`, `startswith`, `endswith`, `notstartswith`, `notendswith` |
| `context` | Context identifiers | `equal`, `notequal`, `in`, `notin` |
| `segment` | Create and edit these in the dashboard | `equal`, `notequal`, `in`, `notin` |

`isnull` and `notnull` take no `values`.

Segment rules made in the dashboard are copied into a new draft as they are. Leave them in place. Reordering them is fine.

## Rollouts

A rollout publishes a new target to a percentage of contexts while the previous target keeps serving everyone else. While it runs, `list_targets` shows two published targets: the one with the active rollout is the new one.

- **Manual:** you choose the starting `rollout_percentage` and raise it with `update_target_rollout`.
- **Automatic:** it starts at 1 percent and moves up once a day through 2, 5, 10, 20 and 50 to 100, then completes by itself. Don't pass `rollout_percentage`; the API rejects it.
- A context is placed by its identifier, so the same context gets the same answer each time. A caller that sends no identifier stays on the previous target until the rollout completes.
- The percentage decides which target a context gets, and that target's rules still come before its base value. A rule that's new on the new target only reaches contexts inside the rollout.
- Pausing and resuming a rollout aren't available through MCP. Use the dashboard.
