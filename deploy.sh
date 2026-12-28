#!/usr/bin/env bash
set -euo pipefail

# ─── Configuration (override via environment or .env.deploy) ───
DEPLOY_ENV_FILE=".env.deploy"
if [[ -f "${DEPLOY_ENV_FILE}" ]]; then
  # shellcheck disable=SC1090
  source "${DEPLOY_ENV_FILE}"
fi

REMOTE_USER="${DEPLOY_USER:-dobraccoon}"
REMOTE_HOST="${DEPLOY_HOST:-85.120.144.105}"
REMOTE_DIR="${DEPLOY_DIR:-/home/${REMOTE_USER}/kcal-app}"
PUBLIC_HOST="${PUBLIC_HOST:-${REMOTE_HOST}}"
SSH_TARGET="${REMOTE_USER}@${REMOTE_HOST}"
ROOT_TARGET="root@${REMOTE_HOST}"
COMPOSE_FILE="docker-compose.prod.yml"
ENV_FILE=".env.prod"
PROJECT_NAME="kcal"

# ─── Helpers ───────────────────────────────────────────────────
ssh_cmd() {
  ssh "${SSH_TARGET}" "$@"
}

ssh_root() {
  ssh "${ROOT_TARGET}" "$@"
}

check_env_file() {
  if [[ ! -f "${ENV_FILE}" ]]; then
    echo "ERROR: ${ENV_FILE} not found. Copy .env.example to ${ENV_FILE} and fill in values."
    exit 1
  fi
}

get_base_path() {
  local bp
  bp=$(grep -E '^KCAL_BASE_PATH=' "${ENV_FILE}" 2>/dev/null | cut -d= -f2)
  echo "${bp:-kcal}"
}

setup_caddy_route() {
  # Base path comes from .env.prod (KCAL_BASE_PATH) so the secret stays out of git
  local base_path
  base_path=$(get_base_path)
  echo "==> Installing /${base_path} route into Caddy..."
  sed "s|__BASE_PATH__|${base_path}|g" ./caddy/kcal.caddy.template > /tmp/kcal.caddy.rendered
  rsync -az /tmp/kcal.caddy.rendered "${ROOT_TARGET}:/etc/caddy/kcal.caddy"
  rm -f /tmp/kcal.caddy.rendered
  # Add the import line once, right before the file_server fallback inside `route`
  ssh_root "grep -q 'import /etc/caddy/kcal.caddy' /etc/caddy/Caddyfile || \
    (cp /etc/caddy/Caddyfile /etc/caddy/Caddyfile.bak.\$(date +%s) && \
     sed -i 's|^\\(\\s*\\)file_server {|\\1import /etc/caddy/kcal.caddy\\n\\n\\1file_server {|' /etc/caddy/Caddyfile)"
  ssh_root "/usr/local/bin/caddy validate --config /etc/caddy/Caddyfile >/dev/null && systemctl reload caddy"
  echo "    Caddy route installed and reloaded."
}

# ─── Commands ──────────────────────────────────────────────────
case "${1:-deploy}" in
  setup)
    echo "==> Installing Docker on ${REMOTE_HOST} (as root)..."
    ssh_root "command -v docker >/dev/null 2>&1 || (apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq docker.io docker-compose-v2)"
    ssh_root "usermod -aG docker ${REMOTE_USER} && systemctl enable --now docker"
    setup_caddy_route
    echo "==> Setup complete."
    ;;

  stop)
    echo "==> Stopping kcal containers on ${REMOTE_HOST}..."
    ssh_cmd "cd ${REMOTE_DIR} && docker compose -f ${COMPOSE_FILE} --env-file ${ENV_FILE} -p ${PROJECT_NAME} down"
    echo "==> Stopped."
    ;;

  start)
    echo "==> Starting kcal containers on ${REMOTE_HOST}..."
    ssh_cmd "cd ${REMOTE_DIR} && docker compose -f ${COMPOSE_FILE} --env-file ${ENV_FILE} -p ${PROJECT_NAME} up -d"
    echo "==> Started."
    ;;

  deploy|"")
    check_env_file

    echo "==> Syncing project to ${REMOTE_HOST}:${REMOTE_DIR}..."
    rsync -az --delete \
      --exclude '.git' \
      --exclude 'node_modules' \
      --exclude 'target' \
      --exclude 'dist' \
      --exclude 'venv' \
      --exclude 'logs' \
      --exclude 'logs-*' \
      --exclude 'screenshots' \
      --exclude 'bugs' \
      --exclude '.env.local' \
      --exclude '.env.deploy' \
      --exclude 'mobile' \
      --exclude 'materials' \
      --exclude 'SECURITY_AUDIT.md' \
      ./ "${SSH_TARGET}:${REMOTE_DIR}/"

    echo "==> Uploading ${ENV_FILE} to server..."
    rsync -az "${ENV_FILE}" "${SSH_TARGET}:${REMOTE_DIR}/${ENV_FILE}"

    echo "==> Stopping existing containers..."
    ssh_cmd "cd ${REMOTE_DIR} && docker compose -f ${COMPOSE_FILE} --env-file ${ENV_FILE} -p ${PROJECT_NAME} down 2>/dev/null || true"

    echo "==> Building and starting containers..."
    ssh_cmd "cd ${REMOTE_DIR} && docker compose -f ${COMPOSE_FILE} --env-file ${ENV_FILE} -p ${PROJECT_NAME} up -d --build"

    echo "==> Cleaning up old images..."
    ssh_cmd "docker image prune -f || true"

    setup_caddy_route

    echo ""
    echo "==> Deploy complete!"
    echo "    UI:  https://${PUBLIC_HOST}/$(get_base_path)/"
    echo "    API: https://${PUBLIC_HOST}/$(get_base_path)/api"
    ;;

  caddy)
    setup_caddy_route
    ;;

  logs)
    LOCAL_LOGS_DIR="./logs-$(date +%Y%m%d-%H%M%S)"
    mkdir -p "${LOCAL_LOGS_DIR}"

    echo "==> Downloading server logs from ${REMOTE_HOST}..."
    ssh_cmd "docker cp kcal-server:/app/logs/. /tmp/kcal-logs-export 2>/dev/null || mkdir -p /tmp/kcal-logs-export"
    rsync -az "${SSH_TARGET}:/tmp/kcal-logs-export/" "${LOCAL_LOGS_DIR}/"
    ssh_cmd "rm -rf /tmp/kcal-logs-export"
    ssh_cmd "docker logs --tail 1000 kcal-server 2>&1" > "${LOCAL_LOGS_DIR}/docker-stdout.log" 2>/dev/null || true

    echo "==> Logs downloaded to ${LOCAL_LOGS_DIR}/"
    ls -lh "${LOCAL_LOGS_DIR}/"
    ;;

  *)
    echo "Usage: ./deploy.sh [setup|deploy|start|stop|logs|caddy]"
    echo ""
    echo "  setup   - One-time server prep: install Docker, add /kcal route to Caddy"
    echo "  deploy  - Full deploy: sync, rebuild, restart (default)"
    echo "  start   - Start existing containers"
    echo "  stop    - Stop running containers"
    echo "  logs    - Download server logs to local directory"
    echo "  caddy   - Update and reload the Caddy /kcal route only"
    echo ""
    echo "Configuration: create .env.deploy with DEPLOY_USER, DEPLOY_HOST, DEPLOY_DIR, PUBLIC_HOST"
    exit 1
    ;;
esac
