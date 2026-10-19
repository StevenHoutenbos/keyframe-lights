# Keyframe Lights

Home Assistant custom integration (domain `keyframe_lights`) that drives light groups through the day with keyframes, optionally following the sun.

- Vocabulary: use the terms in `CONTEXT.md` exactly (Light Group, Scene, Light Setting, Clock/Solar Keyframe, Compression, Yearly Span, Dimmer Level, Boost, Manual Hold, …) in code, UI text and docs.
- Plan, architecture, WebSocket contract: `docs/plan.md`. Decisions: `docs/adr/`.
- `custom_components/keyframe_lights/engine/` is pure Python and must never import `homeassistant`. `engine/model.py` is the shared contract; change it only deliberately and keep `to_dict`/`from_dict` round-tripping.
- Engine tests: `uv run --python 3.13 --with-requirements requirements_engine_test.txt pytest tests/engine`
- Integration tests: `tests/integration`, using pytest-homeassistant-custom-component (`requirements_test.txt`).
- End-to-end: a throwaway local Home Assistant with simulated lights (`dev/run-ha.sh`, `dev/onboard.py`, `dev/smoke_ws.py`); see `docs/dev-setup.md`.
- Frontend: `frontend/` (Lit + TypeScript + Vite). Build output `custom_components/keyframe_lights/frontend/keyframe-lights-panel.js` is committed.
- Issues and PRs live on GitHub (`StevenHoutenbos/keyframe-lights`). Reference the issue in PRs (`Closes #N`).
- **Never change anything in the user's real Home Assistant instance without explicit permission** — no service calls, config edits, installs or restarts. Read-only inspection only when access is granted.
