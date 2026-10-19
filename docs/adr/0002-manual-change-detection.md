# Detect Manual Changes by Context, then by comparing with what was sent

A member light's `state_changed` event is a Manual Change only when (1) its Context is not one the controller created for its own service calls (checked by `context.id` and `context.parent_id`), (2) the light was available before and after (unavailable/unknown and back is never a Manual Change; the light is re-sent its target instead), (3) the Timeline is actually driving it (Group Light on, not paused, not already on Manual Hold), and (4) the reported state differs visibly (`throttle.is_visible_change`) from what we last sent, after quantising our brightness to HA's 255 steps. While a command's transition is still running (its `transition` + 5 s grace), only an on/off flip that matches neither the start nor the target, or a brightness outside the start–target envelope (±3 points), counts; colour-only changes are ignored during that window.

We chose this because many integrations (Zigbee2MQTT, ZHA polling, some Wi-Fi bulbs) report intermediate or late states with a *fresh* Context, so Context alone would turn every 30-second Blend step into a false Manual Change, while comparison alone cannot tell our own commands apart from someone else's when they happen to agree.

## Considered Options

- **Context only** — simplest, but false positives on lights that report asynchronously, which under Hold Light / Hold Group would freeze the Timeline at random.
- **State comparison only** — no false positives from late reports, but a light that cannot reach a target exactly (rounding, firmware clamping) would look manually changed forever.
- **Settle check after each transition** (compare the state once the transition should be done, without an event) — catches colour-only changes mid-transition, but turns every capability mismatch into a Manual Change; rejected.

## Consequences

- A colour-only Manual Change made during the in-flight window of one of our commands is missed. With the default 30 s interval most lights are idle between visible changes, so this is rare; the next comparison happens on the next foreign state report.
- Changes made while the Group Light is off or the Timeline is paused are not Manual Changes; switching the Group Light on (or resuming) puts every light back on the Timeline anyway.
- "What we last sent" is only meaningful while we have been driving the light. So whenever the Timeline (re)takes control (Group Light on/adjusted, resume, Reset Dimmer, Auto On, end of a Preview, return from unavailable) it forgets that bookkeeping and resends every driven light its target at once; the in-flight envelope then starts at the light's actual state when the command goes out (#28). During a Preview nothing is detected at all.
- Each detected Manual Change is recorded with its source resolved from the same Context (and its parent chain): user, automation, script, service, or — when Home Assistant knows nothing about the Context — `device`, i.e. a change from outside Home Assistant (the light, its app or bridge). A late device report that slips past the comparison would therefore show up as `device`; the record keeps `expected`, `observed` and `in_flight` so such false positives can be told apart (#34).
