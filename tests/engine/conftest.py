"""Engine tests import `engine` directly, so they never need Home Assistant installed."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "custom_components" / "keyframe_lights"))
