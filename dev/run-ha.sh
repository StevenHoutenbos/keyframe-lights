#!/usr/bin/env bash
# Run a throwaway, local-only Home Assistant with Keyframe Lights and simulated lights.
#
#   dev/run-ha.sh [CONFIG_DIR]      (default: dev/.ha-config, gitignored)
#
# Needs a Python that matches Home Assistant's requirement (2026.x: >= 3.14.2) and uv.
# Override the interpreter with HA_PYTHON=/path/to/python3.14, the HA version with
# HA_VERSION=2026.10.2. The venv lives in .venv-ha/ (gitignored).
set -euo pipefail

repo="$(cd "$(dirname "$0")/.." && pwd)"
config_dir="${1:-$repo/dev/.ha-config}"
venv="$repo/.venv-ha"
ha_version="${HA_VERSION:-2026.10.2}"
python="${HA_PYTHON:-python3.14}"

if [ ! -x "$venv/bin/hass" ]; then
  uv venv --python "$python" "$venv"
  uv pip install --python "$venv/bin/python" "homeassistant==$ha_version" websockets
fi

mkdir -p "$config_dir/custom_components" "$config_dir/.storage"
# Bind to 127.0.0.1:8133 only (see the comment in configuration.yaml).
cp "$repo/dev/ha-config/http-store.json" "$config_dir/.storage/http"
cp "$repo/dev/ha-config/configuration.yaml" "$config_dir/configuration.yaml"
ln -sfn "$repo/custom_components/keyframe_lights" "$config_dir/custom_components/keyframe_lights"
ln -sfn "$repo/dev/ha-config/custom_components/kl_sim" "$config_dir/custom_components/kl_sim"

echo "Home Assistant config: $config_dir -> http://127.0.0.1:8133"
exec "$venv/bin/hass" --config "$config_dir"
