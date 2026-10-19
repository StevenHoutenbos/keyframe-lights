"""End-to-end smoke test against the throwaway dev Home Assistant (see docs/dev-setup.md).

    .venv-ha/bin/python dev/smoke_ws.py [--url http://127.0.0.1:8133] [--token-file dev/.ha-config/.dev-token]

Saves a "Smoke Test" Light Group over the simulated lights (replacing one saved
earlier), then checks validate / evaluate / capture / status and drives the Group
Light. Exits non-zero on the first failed check. Never point this at a real
Home Assistant: it switches lights and stores a Light Group.
"""

from __future__ import annotations

import argparse
import asyncio
import copy
import sys
from pathlib import Path

import aiohttp

GROUP_LIGHT = "light.smoke_test"
PAUSE_SWITCH = "switch.smoke_test_timeline"
LIGHTS = ["light.living_color", "light.living_ct", "light.living_dimmer", "light.living_flaky"]


def setting(on=True, brightness=None, kelvin=None, rgb=None):
    return {"on": on, "brightness": brightness, "color_temp_kelvin": kelvin, "rgb_color": rgb}


def keyframe(kid, scene, clock=None, sun=None, **extra):
    return {
        "id": kid,
        "scene_id": scene,
        "kind": "clock" if clock else "solar",
        "clock_time": clock,
        "sun": sun,
        "transition": {"kind": "blend", "fade_minutes": 10, "easing": {"preset": "linear", "bezier": None}},
        "auto_on": False,
        "reset_dimmer": False,
        **extra,
    }


def sun(event, offset=0, compression=100):
    return {
        "event": event,
        "elevation": None,
        "direction": None,
        "offset_minutes": offset,
        "compression": compression,
        "clamp": None,
    }


GROUP = {
    "id": "smoke",
    "name": "Smoke Test",
    "lights": LIGHTS,
    "hold_policy": "hold_group",
    "boost_color": "timeline",
    "update_interval_s": 5,
    "scenes": {
        "night": {
            "id": "night",
            "name": "Night",
            "default": setting(brightness=5, kelvin=2200),
            "lights": {"light.living_dimmer": setting(on=False)},
        },
        "day": {"id": "day", "name": "Day", "default": setting(brightness=100, kelvin=4000), "lights": {}},
        "evening": {
            "id": "evening",
            "name": "Evening",
            "default": setting(brightness=60, kelvin=2700),
            "lights": {"light.living_color": setting(on=None, rgb=[255, 140, 60])},
        },
    },
    "timelines": {
        "all": {
            "id": "all",
            "name": "Every day",
            "weekdays": [0, 1, 2, 3, 4, 5, 6],
            "keyframes": [
                keyframe("morning", "day", sun=sun("sunrise", 30, 50)),
                keyframe("evening", "evening", sun=sun("sunset", -30)),
                keyframe("night", "night", clock="23:00"),
            ],
        }
    },
    "dimmer_responses": {},
    "light_options": {},
}


class Smoke:
    def __init__(self, url: str, token: str) -> None:
        self.url, self.token, self._id, self.failed = url, token, 0, False

    def check(self, ok: bool, what: str) -> None:
        print(("PASS " if ok else "FAIL ") + what)
        self.failed |= not ok

    async def cmd(self, type_: str, **kw):
        self._id += 1
        await self.ws.send_json({"id": self._id, "type": type_, **kw})
        while True:
            msg = await self.ws.receive_json()
            if msg.get("id") == self._id and msg["type"] == "result":
                return msg

    async def service(self, domain: str, service: str, **data) -> None:
        msg = await self.cmd("call_service", domain=domain, service=service, service_data=data)
        if not msg["success"]:
            raise RuntimeError(msg)

    async def state(self, entity_id: str):
        async with self.session.get(
            f"{self.url}/api/states/{entity_id}", headers={"Authorization": f"Bearer {self.token}"}
        ) as resp:
            return await resp.json() if resp.status == 200 else None

    async def run(self) -> None:
        async with (
            aiohttp.ClientSession() as self.session,
            self.session.ws_connect(f"{self.url}/api/websocket") as ws,
        ):
            self.ws = ws
            await ws.receive_json()
            await ws.send_json({"type": "auth", "access_token": self.token})
            self.check((await ws.receive_json())["type"] == "auth_ok", "WebSocket auth")

            lights = (await self.cmd("keyframe_lights/lights"))["result"]["lights"]
            self.check(
                set(LIGHTS) <= {light["entity_id"] for light in lights}, "lights lists the simulated lights"
            )
            taken = {light["group_id"] for light in lights if light["entity_id"] in LIGHTS} - {None, "smoke"}
            if taken:
                self.check(False, f"simulated lights are free (delete Light Group(s) {sorted(taken)} first)")
                return

            bad = copy.deepcopy(GROUP)
            bad["timelines"]["all"]["keyframes"].insert(1, keyframe("clash", "day", clock="07:00"))
            issues = (await self.cmd("keyframe_lights/validate", group=bad))["result"]["issues"]
            self.check(
                any(i["code"] == "overlap" for i in issues), "validate reports an overlapping Yearly Span"
            )
            saved = (await self.cmd("keyframe_lights/group/save", group=bad))["result"]["saved"]
            self.check(saved is False, "group/save refuses a group with errors")

            result = (await self.cmd("keyframe_lights/group/save", group=GROUP))["result"]
            self.check(result["saved"] is True, "group/save stores a valid group")
            config = (await self.cmd("keyframe_lights/config"))["result"]["config"]
            self.check(config["groups"]["smoke"] == GROUP, "stored group round-trips unchanged")

            for day in ("2026-06-21", "2026-12-21"):
                msg = await self.cmd("keyframe_lights/evaluate", group=GROUP, timeline_id="all", date=day)
                ok = (
                    msg["success"]
                    and len(msg["result"]["samples"]) == 288
                    and len(msg["result"]["keyframes"]) == 3
                )
                self.check(ok, f"evaluate {day}: 3 keyframes, 288 samples")

            captured = (await self.cmd("keyframe_lights/capture", entity_ids=LIGHTS))["result"]["lights"]
            self.check(set(captured) == set(LIGHTS), "capture returns every light")

            await asyncio.sleep(1)
            self.check(await self.state(GROUP_LIGHT) is not None, f"{GROUP_LIGHT} exists")
            self.check(await self.state(PAUSE_SWITCH) is not None, f"{PAUSE_SWITCH} exists")

            await self.service("switch", "turn_on", entity_id=PAUSE_SWITCH)
            await self.service("light", "turn_on", entity_id=GROUP_LIGHT)
            await asyncio.sleep(2)
            states = [await self.state(e) for e in LIGHTS]
            self.check(all(s["state"] in ("on", "off") for s in states), "Group Light on drives the members")
            await self.service("light", "turn_on", entity_id=GROUP_LIGHT, brightness_pct=30)
            await asyncio.sleep(2)
            shown = (await self.state(GROUP_LIGHT))["attributes"]["brightness"]
            self.check(abs(shown - 77) <= 2, f"Group Light shows the requested 30 % (brightness {shown})")
            await self.service("light", "turn_off", entity_id=GROUP_LIGHT)
            await asyncio.sleep(2)
            states = [await self.state(e) for e in LIGHTS]
            self.check(all(s["state"] == "off" for s in states), "Group Light off switches every member off")

            sub = await self.cmd("keyframe_lights/status/subscribe")
            event = await ws.receive_json()
            self.check(
                sub["success"] and "smoke" in event["event"]["status"], "status/subscribe sends status"
            )

            deleted = await self.cmd("keyframe_lights/group/delete", group_id="smoke")
            await asyncio.sleep(1)
            gone = await self.state(GROUP_LIGHT) is None and await self.state(PAUSE_SWITCH) is None
            self.check(deleted["success"] and gone, "group/delete removes the group and its entities")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:8133")
    parser.add_argument("--token-file", default=str(Path(__file__).parent / ".ha-config" / ".dev-token"))
    args = parser.parse_args()
    smoke = Smoke(args.url.rstrip("/"), Path(args.token_file).read_text().strip())
    asyncio.run(smoke.run())
    sys.exit(1 if smoke.failed else 0)


if __name__ == "__main__":
    main()
