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
# The Lovelace card, loaded on every dashboard page (see panel.py).
CARD_JS_FILENAME = "keyframe-lights-card.js"

PLATFORMS = ["light", "select", "switch"]

SERVICE_SELECT_TIMELINE = "select_timeline"
SERVICE_RESET = "reset"
SERVICE_APPLY_SCENE = "apply_scene"

# Dispatcher signals; payload: group_id. Sent when a Light Group is saved for the
# first time (entities must be created) or deleted (entities must go).
SIGNAL_GROUP_ADDED = f"{DOMAIN}_group_added"
SIGNAL_GROUP_REMOVED = f"{DOMAIN}_group_removed"

# Repairs issue (one per Light Group) raised when a group's Timelines stop
# validating, e.g. Yearly Spans overlapping after the home location changed.
ISSUE_TIMELINE_OVERLAP = "timeline_overlap"
