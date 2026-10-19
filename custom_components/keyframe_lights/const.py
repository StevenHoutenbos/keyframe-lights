"""Constants for Keyframe Lights."""

DOMAIN = "keyframe_lights"
STORAGE_KEY = f"{DOMAIN}.config"
STORAGE_VERSION = 1

PANEL_URL_PATH = "keyframe-lights"
PANEL_TITLE = "Keyframe Lights"
PANEL_ICON = "mdi:timeline-clock-outline"
PANEL_COMPONENT_NAME = "keyframe-lights-panel"
PANEL_STATIC_URL = f"/{DOMAIN}_static"
PANEL_JS_FILENAME = "keyframe-lights-panel.js"

PLATFORMS = ["light", "switch"]
