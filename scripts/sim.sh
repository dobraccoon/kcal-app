#!/usr/bin/env bash
set -euo pipefail

# ─── iPhone 13 Pro simulator control for local KCal testing ───
#
# Usage: ./scripts/sim.sh [up|open|stop|restart|status|erase|screenshot]
#
# The app URL defaults to the local dev/compose web server; override:
#   SIM_URL=http://localhost:3000 ./scripts/sim.sh up

DEVICE_NAME="iPhone 13 Pro"
DEVICE_TYPE="com.apple.CoreSimulator.SimDeviceType.iPhone-13-Pro"
APP_URL="${SIM_URL:-http://localhost:3000}"

device_udid() {
  xcrun simctl list devices available | grep -F "${DEVICE_NAME} (" | grep -oE '[0-9A-F-]{36}' | head -1
}

device_state() {
  local udid="$1"
  xcrun simctl list devices | grep "${udid}" | grep -oE '\((Booted|Shutdown|Creating)\)' | tr -d '()'
}

ensure_device() {
  local udid
  udid=$(device_udid || true)
  if [[ -z "${udid}" ]]; then
    echo "==> Creating '${DEVICE_NAME}' simulator (newest compatible iOS runtime)..."
    udid=$(xcrun simctl create "${DEVICE_NAME}" "${DEVICE_TYPE}")
    echo "    Created: ${udid}"
  fi
  echo "${udid}"
}

boot_device() {
  local udid="$1"
  if [[ "$(device_state "${udid}")" != "Booted" ]]; then
    echo "==> Booting ${DEVICE_NAME}..."
    xcrun simctl boot "${udid}"
    xcrun simctl bootstatus "${udid}" -b >/dev/null
  fi
  open -a Simulator --args -CurrentDeviceUDID "${udid}"
}

case "${1:-up}" in
  up)
    udid=$(ensure_device)
    boot_device "${udid}"
    echo "==> Opening ${APP_URL} in simulator Safari..."
    xcrun simctl openurl "${udid}" "${APP_URL}"
    echo "==> Ready. Tip: ./scripts/sim.sh open — reload the app after a rebuild."
    ;;

  open)
    udid=$(device_udid) || { echo "ERROR: simulator not found, run './scripts/sim.sh up' first"; exit 1; }
    [[ "$(device_state "${udid}")" == "Booted" ]] || { echo "ERROR: simulator not booted, run './scripts/sim.sh up'"; exit 1; }
    url="${2:-${APP_URL}}"
    echo "==> Opening ${url}..."
    xcrun simctl openurl "${udid}" "${url}"
    ;;

  stop)
    udid=$(device_udid || true)
    if [[ -n "${udid}" && "$(device_state "${udid}")" == "Booted" ]]; then
      echo "==> Shutting down ${DEVICE_NAME}..."
      xcrun simctl shutdown "${udid}"
    else
      echo "==> ${DEVICE_NAME} is not running."
    fi
    ;;

  restart)
    "$0" stop
    "$0" up
    ;;

  status)
    udid=$(device_udid || true)
    if [[ -z "${udid}" ]]; then
      echo "${DEVICE_NAME}: not created (run './scripts/sim.sh up')"
    else
      echo "${DEVICE_NAME}: $(device_state "${udid}")  (${udid})"
    fi
    ;;

  erase)
    udid=$(device_udid) || { echo "Nothing to erase."; exit 0; }
    echo "==> Erasing ${DEVICE_NAME} (factory reset, clears Safari cache/PWA data)..."
    xcrun simctl shutdown "${udid}" 2>/dev/null || true
    xcrun simctl erase "${udid}"
    echo "==> Done."
    ;;

  screenshot)
    udid=$(device_udid) || { echo "ERROR: simulator not found"; exit 1; }
    out="${2:-screenshots/sim-$(date +%Y%m%d-%H%M%S).png}"
    mkdir -p "$(dirname "${out}")"
    # simctl needs an absolute path
    [[ "${out}" = /* ]] || out="$(pwd)/${out}"
    xcrun simctl io "${udid}" screenshot "${out}"
    echo "==> Saved ${out}"
    ;;

  *)
    echo "Usage: ./scripts/sim.sh [up|open [url]|stop|restart|status|erase|screenshot [file]]"
    echo ""
    echo "  up          - Create (if needed), boot and open the app in Safari (default)"
    echo "  open [url]  - Open/reload a URL in the booted simulator"
    echo "  stop        - Shut the simulator down"
    echo "  restart     - stop + up"
    echo "  status      - Show simulator state"
    echo "  erase       - Factory reset (clears Safari cache and PWA data)"
    echo "  screenshot  - Save a PNG screenshot"
    echo ""
    echo "  App URL: \$SIM_URL (default http://localhost:3000)"
    exit 1
    ;;
esac
