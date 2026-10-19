# Dev setup: a throwaway Home Assistant for end-to-end testing

Unit and integration tests (`tests/engine`, `tests/integration`) cover most behaviour, but the
integration, the Timeline loop and the panel only really meet in a running Home Assistant. This
page describes the local, disposable instance used for that. It never touches a real
Home Assistant or a real device.

## What you get

- Home Assistant (2026.x, Python ≥ 3.14.2) in `.venv-ha/`, config in `dev/.ha-config/` (both gitignored).
- Bound to **127.0.0.1:8133** only, located in Amsterdam (52.37, 4.90, Europe/Amsterdam).
- **No `default_config` and no discovery or network integrations** (zeroconf, ssdp, dhcp,
  bluetooth, usb, cloud, …). Only `frontend`, `config`, `recorder`/`history`/`logbook`, `logger`
  and what Home Assistant always loads.
- Keyframe Lights symlinked from `custom_components/keyframe_lights`, so code changes need only a
  restart. The panel bundle is served from the committed build; rebuild it with
  `cd frontend && npm run build` and hard-reload the browser.
- Simulated lights from the dev-only `kl_sim` platform (`dev/ha-config/custom_components/kl_sim`,
  in memory, never shipped):

  | Entity | Supports | Use |
  |---|---|---|
  | `light.living_color` | colour + colour temperature 2000–6500 K | reports intermediate states during a transition, with a fresh Context after 5 s (like Zigbee2MQTT/ZHA), to exercise Manual Change detection |
  | `light.living_ct` | colour temperature 2200–4000 K | kelvin clamping |
  | `light.living_dimmer` | brightness only | |
  | `light.living_flaky` | colour + colour temperature | make it unavailable and back |
  | `light.hall_plug` | on/off only | |

  `kl_sim.set_available` (`entity_id`, `available`, optional `power_on_default`) makes a light
  unavailable and back; with `power_on_default: true` it returns on at full brightness, like a
  bulb switched on at the wall.

## Run it

```sh
dev/run-ha.sh                        # first run creates .venv-ha (uv) and installs Home Assistant
```

Pick the interpreter or version with `HA_PYTHON=/path/to/python3.14` and `HA_VERSION=2026.10.2`.
A different config directory can be passed as the first argument. Stop it with Ctrl-C.

In a second terminal, once `http://127.0.0.1:8133` answers:

```sh
.venv-ha/bin/python dev/onboard.py   # admin user dev/dev, Keyframe Lights config entry, token
.venv-ha/bin/python dev/smoke_ws.py  # WebSocket + Group Light smoke test, exits non-zero on failure
```

`onboard.py` is safe to re-run. It writes a long-lived token to `dev/.ha-config/.dev-token` for
scripts. Open <http://127.0.0.1:8133>, log in as `dev` / `dev` (local-only credentials of this
throwaway instance) and use **Keyframe Lights** in the sidebar.

To start over, stop Home Assistant and delete `dev/.ha-config/`.

### Why HTTP is not in configuration.yaml

Since 2026.x Home Assistant imports an `http:` YAML block as a *pending* config that has to be
confirmed in the UI within five minutes; otherwise it reverts to the default (all interfaces,
port 8123) and exits. `run-ha.sh` instead seeds `.storage/http` from
`dev/ha-config/http-store.json` with a confirmed 127.0.0.1:8133 config.

## Useful checks

- Logs: `dev/.ha-config/home-assistant.log`. `custom_components.keyframe_lights` logs at debug level
  (Manual Change, Auto On, Reset Dimmer).
- Watch what is sent to the lights: subscribe to `call_service` events
  (`{"type": "subscribe_events", "event_type": "call_service"}`) or use the History page.
- Use a short **Update interval** (e.g. 5 s in the Light Group's Advanced settings) to see a Blend
  move.
- Manual Change: change a member light from Developer Tools ▸ Actions (`light.turn_on`); every
  call there has a fresh Context. Each Hold Policy reacts differently: Enforce resends the
  Timeline's value, Hold Light and Hold Group put the light or the group on Manual Hold until the
  Group Light is adjusted.
- Repairs: change the home location (Settings ▸ System ▸ General, e.g. to 69.65, 18.96) and a
  Timeline whose Yearly Spans now overlap raises a Repairs issue; moving back clears it.
- Panel at phone width: the browser's device toolbar (e.g. 390 × 844).

## Never

Do not point these scripts at a real Home Assistant. `smoke_ws.py` switches lights and saves (then
deletes) a Light Group, and `onboard.py` creates users and tokens.
