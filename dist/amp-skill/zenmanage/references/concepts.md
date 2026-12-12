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
- Flag name: 100 characters at most. Description: 200 at most.
- The **default value** (`set_default_flag_value`) is what new environments start with. To change what an existing environment serves, publish a target.
- A value can't be deleted (`delete_flag_value`) while it's published, used by a draft or scheduled target, used by a rule or set as the default.
- `update_flag_value` changes the value in every environment that serves it, at once. It's refused where an environment that requires typed confirmation serves the value.
- A flag can be **archived** (`archive_flag`) instead of deleted. It stays, with its key, values, targets and history, but it is out of service: it's left out of the published flag file, so SDKs get their fallback value, and `list_flags` leaves it out unless you pass `include_archived: true`. `get_flag` still reads it, with `archived: true`. `restore_flag` puts it back as it was. An archived flag keeps its key, so a new flag can't take it, and its values and targets can't be edited until it's restored. Delete is the permanent one. Both need a plan with flag lifecycle management.
- `update_flag` changes a flag's name, description, permanence and which SDKs can see it. Leave `description` out to keep the current one; `null` clears it. A change to which SDKs can see the flag is refused, with the rest of that update, where an environment that requires typed confirmation serves the flag.

## Targets

| Status | Meaning |
| --- | --- |
| `draft` | Being edited. Serves nothing. |
| `scheduled` | Will be published at its `scheduled_at` time. |
| `published` | Live. |
| `expired` | Replaced by a later publish, or rolled back when its rollout was aborted. |

- `create_target` copies the published target, rules included, into a new draft.
- `update_target`, the rule tools and `initialize_target_rollout` work on drafts. A published target's rules can't be edited.
- An environment with `comments_required` needs a `comment` on `publish_target`.

## Rules

- Rules are checked in order. The first match wins. If none match, the target's base value is served.
- Each rule has one condition and serves one value. A target holds up to 50 rules, and a condition up to 100 values.

| `selector` | `values` | `comparer` |
| --- | --- | --- |
| `attribute` (name it in `sub_selector`) | Values to compare against | `equal`, `notequal`, `in`, `notin`, `gt`, `gte`, `lt`, `lte`, `isnull`, `notnull`, `contains`, `notcontains`, `startswith`, `endswith`, `notstartswith`, `notendswith` |
| `context` | Context identifiers, or `{"ulid": "..."}` objects | `equal`, `notequal`, `in`, `notin` |
| `segment` | `{"ulid": "..."}` objects, one per segment | `equal`, `notequal`, `in`, `notin` |

`isnull` and `notnull` take no `values`.

- A context identifier sent as a string matches a context of any type. To keep a rule's context type, send the `{"ulid": "..."}` of the entry in its `criteria.contexts`.
- Segments are made and filled in the dashboard. Take a segment's `ulid` from `list_segments` for the target's environment: a rule can't use a segment from another one. If you can't tell which segment the person means, ask.
- A segment rule with nothing in `criteria.segments` has lost its segment. It matches no one, `notin` and `notequal` rules included. Tell the person.

## Rollouts

A rollout publishes a new target to a percentage of contexts while the previous target keeps serving everyone else. While it runs, `list_targets` shows two published targets: the one with the active rollout is the new one.

- **Manual:** you choose the starting `rollout_percentage` and raise it with `update_target_rollout`.
- **Automatic:** it starts at 1 percent and moves up once a day through 2, 5, 10, 20 and 50 to 100, then completes by itself. Don't pass `rollout_percentage`; the API rejects it.
- A context is placed by its identifier, so the same context gets the same answer each time. A caller that sends no identifier stays on the previous target until the rollout completes.
- The percentage decides which target a context gets, and that target's rules still come before its base value. A rule that's new on the new target only reaches contexts inside the rollout.
- Removing the rollout (`delete_target_rollout`) while it's running or paused aborts it: the new target expires and the previous one serves everyone.
- `pause_target_rollout` holds a running rollout and `resume_target_rollout` carries it on at the same percentage. While a rollout is paused, everyone gets the previous target's value and rules. If there's no previous target, the paused one serves everyone. An automatic rollout stops climbing, and next moves up a day after you resume it.
