#!/usr/bin/env bash
set -euo pipefail

# ─── Local KCal stack for simulator/browser testing ───
#
# Usage: ./scripts/dev.sh [up|rebuild|dev|down|logs|status]
#
# Two modes:
#   up / rebuild — full prod-like stack in Docker (web is a static build at :3000)
#   dev          — postgres+server in Docker, Vite dev server with HMR at :3000
#                  (code changes apply instantly, no rebuild needed)

cd "$(dirname "$0")/.."

ENV_FILE=".env.local"
COMPOSE=(docker compose --env-file "${ENV_FILE}")

check_env() {
  [[ -f "${ENV_FILE}" ]] || { echo "ERROR: ${ENV_FILE} not found (see README, Environment Variables)"; exit 1; }
}

case "${1:-up}" in
  up)
    check_env
    echo "==> Starting full stack (postgres + server + web) ..."
    "${COMPOSE[@]}" up -d --build
    echo ""
    echo "==> Up:  web http://localhost:3000   api http://localhost:8080/api"
    echo "    Simulator: ./scripts/sim.sh up"
    ;;

  rebuild)
    check_env
    service="${2:-web}"
    echo "==> Rebuilding '${service}' and restarting..."
    "${COMPOSE[@]}" up -d --build "${service}"
    echo "==> Done. Reload in simulator: ./scripts/sim.sh open"
    ;;

  dev)
    check_env
    echo "==> Starting backend (postgres + server) in Docker..."
    "${COMPOSE[@]}" up -d --build postgres server
    echo "==> Starting Vite dev server with HMR at http://localhost:3000 (Ctrl+C to stop)..."
    echo "    Simulator (in another terminal): ./scripts/sim.sh up"
    cd web && npm install --silent && npm run dev
    ;;

  down)
    check_env
    echo "==> Stopping stack..."
    "${COMPOSE[@]}" down
    echo "==> Stopped."
    ;;

  logs)
    check_env
    "${COMPOSE[@]}" logs -f --tail 100 "${2:-server}"
    ;;

  status)
    docker ps --filter name=kcal- --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
    ;;

  *)
    echo "Usage: ./scripts/dev.sh [up|rebuild [service]|dev|down|logs [service]|status]"
    echo ""
    echo "  up        - Build & start the full stack in Docker (web at :3000)"
    echo "  rebuild   - Rebuild one service (default: web) and restart it"
    echo "  dev       - Backend in Docker + Vite dev server with HMR at :3000"
    echo "  down      - Stop everything"
    echo "  logs      - Tail logs (default: server)"
    echo "  status    - Show kcal containers"
    exit 1
    ;;
esac
