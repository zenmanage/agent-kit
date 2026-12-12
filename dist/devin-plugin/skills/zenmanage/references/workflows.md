<!-- Generated from guidance/ by scripts/build.mjs. Edit the source, not this file. -->

# Common tasks

Each step marked **(ask first)** needs a yes before you call it: it changes what an environment serves, or deletes something for good.

## Find out what a flag serves

1. `list_targets` for the flag and environment. Take the `published` target (`get_target` reads one again later).
2. Match its `value_ulid` against `list_flag_values`.
3. `list_target_rules` on that target to see who gets something else.

## Check what a particular user gets

1. Get the context from the person or their code: its `type`, its `identifier`, and the attributes the flag's rules compare (`list_target_rules` on the published target names them). Don't make them up.
2. `evaluate_flag` with that `context`:

   ```json
   {"type": "user", "identifier": "user-123", "attributes": [{"key": "plan", "values": ["pro"]}]}
   ```

   Attribute values are strings. Only the attributes you pass are compared; ones stored for a known context aren't looked up.
3. Read `resolved_by`: `rule` (a rule matched), `rollout` (the new side of a rollout), `default` (no rule matched; during a rollout, the previous side) or `overlay` (a temporary flag swap that fixes the value whatever the context). A `rule` result doesn't say which side of a rollout the rule is on.

It reads what's published, so it can't try out a draft. It changes nothing: the context isn't stored and the call doesn't count toward usage.

## Add a flag

1. Check it doesn't exist yet: `list_flags` with `search`.
2. `create_flag` **(ask first)**. Every environment serves the "off" value straight away.
3. For anything but a boolean, add the real values with `create_flag_value`.
4. If an environment should serve something else, publish that value as below. Do it only for the environments the person names.
5. New environments start with the default value. Leave it unless the person wants them to start with something else, then use `set_default_flag_value` **(ask first)**.
6. When you add the flag to code, make the code's fallback match the off value, so the app behaves the same if Zenmanage can't be reached. SDK quickstarts: <https://zenmanage.com/developers/quickstarts/>

## Change what an environment serves

1. `list_environments`. If `confirmation_required` is on, do steps 2 to 5, then tell the person which flag, environment and draft to publish in the dashboard.
2. `list_targets`. If a target is `scheduled`, tell the person: it will publish at its time and can replace your change.
3. `create_target` to make a draft.
4. `update_target` with the new `value_ulid` and a `comment` saying why. Change rules if needed.
5. Show the person what will change, rules included.
6. `publish_target` with `confirm: true` **(ask first)**.
7. Check the result with `list_targets`.

To schedule it instead, pass `scheduled_at` to `publish_target` as an ISO 8601 time with its offset **(ask first)**.

## Undo a publish

Follow "Change what an environment serves" with the previous `value_ulid`, and restore any rules that changed. Publishing it needs a new yes **(ask first)**.

## Edit targeting rules

1. Check the environment and its targets, as in steps 1 and 2 of "Change what an environment serves".
2. `create_target`, then `list_target_rules` on the draft.
3. `create_target_rule`, `update_target_rule`, `delete_target_rule` **(ask first)** or `reorder_target_rules`.
   - `update_target_rule` replaces the whole rule. Send the value, description and full condition, including every segment and context you're keeping.
   - `reorder_target_rules` takes every rule with its new position.
4. Show the person the rules in order.
5. `publish_target` with `confirm: true` **(ask first)**, then check with `list_targets` and `list_target_rules`.

## Roll out to a percentage

1. Check the environment and its targets, as in steps 1 and 2 of "Change what an environment serves". Where `confirmation_required` is on, prepare the draft and leave the rollout to the person in the dashboard.
2. If the person didn't say manual or automatic, ask. An automatic rollout climbs to 100 percent by itself, so say that their yes covers the whole climb.
3. `create_target`, then `update_target` with the new value.
4. Show the person the value and rules on the new draft. Rules still apply during a rollout, so a rule can give someone a value whatever the percentage.
5. `publish_target` with `confirm: true`, `rollout_enabled: true`, `rollout_mode`, and `rollout_percentage` for manual mode **(ask first)**. You don't need `initialize_target_rollout`.
6. Move a manual rollout forward with `update_target_rollout` **(ask first)**.
7. Finish with `complete_target_rollout` and `confirm: true` **(ask first)**. An automatic rollout finishes by itself.

A flag can have only one rollout running or paused in an environment. `publish_target` refuses a second one. Publishing without a rollout still goes through, and ends the one in progress.

### Abort a rollout

Where `confirmation_required` is on, ask the person to do this in the dashboard.

1. `list_targets`. The new target is the `published` one whose rollout is running or paused. The other `published` target is what everyone goes back to. Tell the person its value, and about any `scheduled` target that would replace it. If the rollout has already completed, follow "Undo a publish" instead.
2. `delete_target_rollout` on the new target with `confirm: true` **(ask first)**.
3. Check the result. The new target should now be `expired`, and the previous one the only `published` target. If the new target is still `published`, it didn't roll back and everyone gets its value: tell the person, and follow "Undo a publish".

## Archive a flag

Archiving takes a flag out of service and keeps its history and targeting, so it can come back. Use it when the person wants to retire a flag but not lose it; "Remove a flag" deletes for good.

1. Search the codebase for the flag key and remove the code that reads it first. Once the flag is archived, SDKs serve their fallback value for it.
2. `archive_flag` without `confirm`. It changes nothing and returns a checklist: for each environment, when an SDK last used the flag, whether a target publishes or schedules it, and any rollout or temporary swap on it.
3. Show the person the checklist. Say what each environment serves now, and that it will serve the fallback afterwards. An environment with `in_use` still serves the flag: don't archive until they've seen that.
4. `archive_flag` with `confirm: true` **(ask first)**. Where an environment that requires typed confirmation serves the flag or has it scheduled, the call is refused: ask the person to archive it in the dashboard.
5. To bring it back, find it with `list_flags` and `include_archived: true`, then `restore_flag` **(ask first)**. It serves again as it did before, in every environment.

## Remove a flag

1. Search the codebase for the flag key and remove the code that reads it first.
2. Check what each environment serves.
3. `delete_flag` with `confirm: true` **(ask first)**. It removes the flag from every environment and can't be undone. If the person may want it back, offer "Archive a flag" instead. Where an environment that requires typed confirmation serves the flag or has it scheduled, the call is refused: ask the person to delete it in the dashboard.

## When a call fails

| What you see | What to do |
| --- | --- |
| A `confirmation_required` error | The call needs `confirm: true`. This isn't the environment setting of the same name. Ask the person, and retry only after a yes. |
| "requires a typed confirmation" | Stop. The person makes this change in the dashboard. |
| `publish_target` says the target has a rollout set up | Pass `rollout_enabled: true` with the settings it names. `false` serves everyone, so only if the person wants that. |
| "A rollout is running on target" or "A rollout is paused on target" | You can't create a draft yet. Tell the person, and complete or abort that rollout only if they ask. |
| "A rollout is already running" or "A rollout is already paused" | You can't start a second rollout. Tell the person. Complete or abort the first one, or publish with `rollout_enabled: false`, which ends it and serves everyone, only if they ask. |
| `rate_limited` | Wait for the time in `retryAfter`, then retry. |
| `forbidden` | A scope or a grant is missing, or this connection can't be used right now. Say what the message says; don't work around it. |
| `validation_error` | Fix what `fields` lists. |

When you retry a write that may already have gone through, send the same `idempotency_key` where the tool accepts one.

## Access

- A signed-in connection can do what the person's account can do.
- A Management API token (`mgt_...`) is limited to the scopes and projects it was given. To look without changing anything, give it `projects:read`, `flags:read` and `targets:read`.
- Personal access tokens (`pat_...`) no longer work. Don't suggest creating one. A person connects by signing in.
- `evaluate_flag` needs both `flags:read` and `targets:read`.
- Writes are recorded in the audit log in the Zenmanage app.

Setup for each client: <https://zenmanage.com/developers/reference/mcp-server>
