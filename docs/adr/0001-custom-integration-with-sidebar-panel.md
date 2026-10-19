# Ship as a custom integration with a sidebar panel, not an add-on

The plugin is a Python custom integration (distributed via HACS) that runs the engine inside Home Assistant and exposes each Group Light as a native `light` entity; the Timeline editor is a full-screen custom sidebar panel using HA's own auth and WebSocket connection, with configuration in HA's storage so it is covered by HA backups. We chose this because Group Lights must be first-class HA light entities (wall switches, voice assistants and automations target them) and the plugin must work on every install type (OS, Container, Core).

## Considered Options

- **Add-on** — free choice of web stack, but only runs on HA OS/Supervised and could only create Group Lights indirectly via MQTT discovery.
- **Integration + Lovelace card** — a dashboard card is too cramped for a timeline editor with keyframes, curves and Yearly Span bands. A small status/dimmer card may still be added alongside the panel.
- **AppDaemon app** — extra runtime dependency and no proper way to create light entities.
