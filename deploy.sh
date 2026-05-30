#!/usr/bin/env bash
set -euo pipefail

# ─── Configuration (override via environment or .env.deploy) ───
DEPLOY_ENV_FILE=".env.deploy"
if [[ -f "${DEPLOY_ENV_FILE}" ]]; then
  # shellcheck disable=SC1090
  source "${DEPLOY_ENV_FILE}"
fi

REMOTE_USER="${DEPLOY_USER:-dobraccoon}"
REMOTE_HOST="${DEPLOY_HOST:-your-server-ip}"
REMOTE_DIR="${DEPLOY_DIR:-/home/${REMOTE_USER}/kcal-app}"
SSH_TARGET="${REMOTE_USER}@${REMOTE_HOST}"
COMPOSE_FILE="docker-compose.prod.yml"
ENV_FILE=".env.prod"
PROJECT_NAME="kcal"

# ─── Helpers ───────────────────────────────────────────────────
ssh_cmd() {
  ssh "${SSH_TARGET}" "$@"
}

ssh_sudo() {
  ssh -t "${SSH_TARGET}" "$@"
}

check_env_file() {
  if [[ ! -f "${ENV_FILE}" ]]; then
    echo "ERROR: ${ENV_FILE} not found. Copy .env.example to ${ENV_FILE} and fill in values."
    exit 1
  fi
}

setup_host_nginx() {
  echo "==> Setting up host nginx..."
  ssh_sudo "which nginx >/dev/null 2>&1 || (sudo apt-get update -qq && sudo apt-get install -y -qq nginx)"
  ssh_sudo "sudo rm -f /etc/nginx/sites-enabled/default && sudo ln -sf ${REMOTE_DIR}/nginx/kcal.conf /etc/nginx/sites-enabled/kcal.conf && sudo nginx -t && sudo systemctl reload nginx"
  echo "    Host nginx configured and reloaded."
}

# ─── Commands ──────────────────────────────────────────────────
case "${1:-deploy}" in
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

    setup_host_nginx

    echo ""
    echo "==> Deploy complete!"
    echo "    UI:  http://${REMOTE_HOST}/kcal"
    echo "    API: http://${REMOTE_HOST}/kcal/api"
    ;;

  nginx)
    echo "==> Syncing nginx config only..."
    rsync -az ./nginx/ "${SSH_TARGET}:${REMOTE_DIR}/nginx/"
    setup_host_nginx
    echo "==> Done."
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
    echo "Usage: ./deploy.sh [deploy|start|stop|logs|nginx]"
    echo ""
    echo "  deploy  - Full deploy: sync, rebuild, restart (default)"
    echo "  start   - Start existing containers"
    echo "  stop    - Stop running containers"
    echo "  logs    - Download server logs to local directory"
    echo "  nginx   - Update and reload host nginx config only"
    echo ""
    echo "Configuration: create .env.deploy with DEPLOY_USER, DEPLOY_HOST, DEPLOY_DIR"
    exit 1
    ;;
esac
