"""Onboard the throwaway dev Home Assistant and add the Keyframe Lights config entry.

    .venv-ha/bin/python dev/onboard.py [--url http://127.0.0.1:8133] [--token-file dev/.ha-config/.dev-token]

Creates the admin user dev / dev (local dev instance only), finishes onboarding,
adds the keyframe_lights config entry and writes a long-lived access token to
--token-file for scripts (e.g. dev/e2e_ws.py). Safe to re-run: when onboarding is
already done it only logs in.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import time
from pathlib import Path

import aiohttp

USERNAME = PASSWORD = "dev"


async def _token(session: aiohttp.ClientSession, url: str, client_id: str) -> str:
    async with session.get(f"{url}/api/onboarding") as resp:
        steps = {s["step"]: s["done"] for s in await resp.json()}
    if not steps.get("user"):
        async with session.post(
            f"{url}/api/onboarding/users",
            json={
                "client_id": client_id,
                "name": "Dev",
                "username": USERNAME,
                "password": PASSWORD,
                "language": "en",
            },
        ) as resp:
            resp.raise_for_status()
            code = (await resp.json())["auth_code"]
    else:
        # Log in with the login flow.
        async with session.post(
            f"{url}/auth/login_flow",
            json={
                "client_id": client_id,
                "handler": ["homeassistant", None],
                "redirect_uri": f"{client_id}/",
            },
        ) as resp:
            flow = await resp.json()
        async with session.post(
            f"{url}/auth/login_flow/{flow['flow_id']}",
            json={"client_id": client_id, "username": USERNAME, "password": PASSWORD},
        ) as resp:
            code = (await resp.json())["result"]
    async with session.post(
        f"{url}/auth/token", data={"grant_type": "authorization_code", "code": code, "client_id": client_id}
    ) as resp:
        resp.raise_for_status()
        access = (await resp.json())["access_token"]

    headers = {"Authorization": f"Bearer {access}"}
    for step, body in (
        ("core_config", {}),
        ("analytics", {}),
        ("integration", {"client_id": client_id, "redirect_uri": f"{client_id}/?auth_callback=1"}),
    ):
        if not steps.get(step):
            async with session.post(f"{url}/api/onboarding/{step}", json=body, headers=headers) as resp:
                print("onboarding", step, resp.status)
    return access


async def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:8133")
    parser.add_argument("--token-file", default=str(Path(__file__).parent / ".ha-config" / ".dev-token"))
    args = parser.parse_args()
    url, client_id = args.url.rstrip("/"), args.url.rstrip("/")

    async with aiohttp.ClientSession() as session:
        access = await _token(session, url, client_id)
        headers = {"Authorization": f"Bearer {access}"}

        async with session.get(
            f"{url}/api/config/config_entries/entry?domain=keyframe_lights", headers=headers
        ) as resp:
            entries = await resp.json()
        if not entries:
            async with session.post(
                f"{url}/api/config/config_entries/flow", json={"handler": "keyframe_lights"}, headers=headers
            ) as resp:
                flow = await resp.json()
            if flow.get("type") == "form":
                async with session.post(
                    f"{url}/api/config/config_entries/flow/{flow['flow_id']}", json={}, headers=headers
                ) as resp:
                    flow = await resp.json()
            print("config flow:", flow.get("type"), flow.get("title") or flow.get("reason"))
        else:
            print("config entry exists:", entries[0]["state"])

        async with session.ws_connect(f"{url}/api/websocket") as ws:
            await ws.receive_json()
            await ws.send_json({"type": "auth", "access_token": access})
            await ws.receive_json()
            await ws.send_json(
                {
                    "id": 1,
                    "type": "auth/long_lived_access_token",
                    "client_name": f"keyframe-lights-dev-{int(time.time())}",
                    "lifespan": 365,
                }
            )
            msg = await ws.receive_json()
            if not msg.get("success"):
                raise SystemExit(f"could not create token: {json.dumps(msg)}")
            Path(args.token_file).write_text(msg["result"])
            print("long-lived token written to", args.token_file)


if __name__ == "__main__":
    asyncio.run(main())
