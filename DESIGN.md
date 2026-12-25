# Panel design

Applies to `frontend/src` (the panel). The shared sheet is `frontend/src/styles.ts`; use its classes and tokens before writing new CSS.

## Principles

- The lights supply the colour. Controls are neutral; the accent only marks what is selected, the one main action, and text links.
- Nothing reaches Home Assistant before Save, except what says so: Show on lights, Play day, Release, Active Timeline.
- Edit where you see it: brightness on the light's bar, time on the keyframe. Rare settings go under More or on the settings page.
- Use the words of `CONTEXT.md`. Say what happens in plain language next to them.

## Tokens

- Theme: `--kl-*` map Home Assistant's theme variables. No raw colours, except the warm fill of light bars and text on it.
- `--r` (10 px) radius of controls, `--kl-radius` of cards. `--fill` / `--fill-2` rest and hover, `--tint` selected surface, `--accent` selected or main, `--link` text links.
- Text: 14 px body, 12 px `.small`, 20 px `h2`. Numbers in columns use `tabular-nums`.

## Controls

- 40 px high (`.btn`, `.icon-btn`, `.segmented`, inputs, selects); 44 px touch targets on phones.
- One `.btn.primary` per page at most. Deleting asks once in place, never in a browser dialog.
- Every icon button has an `aria-label` and `title`; drag controls also work with the keyboard.

## Layout

- Below 760 px of content width (`store.narrow`) pages stack and the keyframe strip sticks to the top.
- Home Assistant's window does not scroll; `.stage` in the panel does.
