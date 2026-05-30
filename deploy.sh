#!/usr/bin/env bash
set -euo pipefail

REMOTE_USER="dobraccoon"
REMOTE_HOST="144.31.185.207"
REMOTE_DIR="/home/${REMOTE_USER}/kcal-app"
SSH_TARGET="${REMOTE_USER}@${REMOTE_HOST}"
COMPOSE_FILE="docker-compose.prod.yml"
PROJECT_NAME="kcal"

ssh_cmd() {
  ssh "${SSH_TARGET}" "$@"
}

# For commands requiring sudo (allocates TTY for password prompt)
ssh_sudo() {
  ssh -t "${SSH_TARGET}" "$@"
}

setup_host_nginx() {
  echo "==> Setting up host nginx..."

  # Install nginx if not present
  ssh_sudo "which nginx >/dev/null 2>&1 || (sudo apt-get update -qq && sudo apt-get install -y -qq nginx)"

  # Remove default site, symlink our config, test and reload
  ssh_sudo "sudo rm -f /etc/nginx/sites-enabled/default && sudo ln -sf ${REMOTE_DIR}/nginx/kcal.conf /etc/nginx/sites-enabled/kcal.conf && sudo nginx -t && sudo systemctl reload nginx"
  echo "    Host nginx configured and reloaded."

  # Check if skincare-web is still on port 80
  if ssh_cmd "docker ps --format '{{.Names}} {{.Ports}}' | grep -q 'skincare-web.*0.0.0.0:80'"; then
    echo ""
    echo "    WARNING: skincare-web is still bound to port 80!"
    echo "    You must change it to port 3080 for host nginx to work."
    echo "    Update skincare docker-compose: ports '3080:80' instead of '80:80'"
    echo "    Then restart skincare containers."
    echo ""
  fi
}

case "${1:-deploy}" in
  stop)
    echo "==> Stopping kcal containers on ${REMOTE_HOST}..."
    ssh_cmd "cd ${REMOTE_DIR} && docker compose -f ${COMPOSE_FILE} -p ${PROJECT_NAME} down"
    echo "==> Stopped."
    ;;

  start)
    echo "==> Starting kcal containers on ${REMOTE_HOST}..."
    ssh_cmd "cd ${REMOTE_DIR} && docker compose -f ${COMPOSE_FILE} -p ${PROJECT_NAME} up -d"
    echo "==> Started."
    ;;

  deploy|"")
    echo "==> Syncing project to ${REMOTE_HOST}:${REMOTE_DIR}..."
    rsync -az --delete \
      --exclude '.git' \
      --exclude 'node_modules' \
      --exclude 'target' \
      --exclude 'dist' \
      --exclude '.env' \
      --exclude 'mobile' \
      ./ "${SSH_TARGET}:${REMOTE_DIR}/"

    echo "==> Stopping existing containers..."
    ssh_cmd "cd ${REMOTE_DIR} && docker compose -f ${COMPOSE_FILE} -p ${PROJECT_NAME} down 2>/dev/null || true"

    echo "==> Building and starting containers..."
    ssh_cmd "cd ${REMOTE_DIR} && docker compose -f ${COMPOSE_FILE} -p ${PROJECT_NAME} up -d --build"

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

    # Copy log files from the Docker volume via a temporary container
    ssh_cmd "docker cp kcal-server:/app/logs/. /tmp/kcal-logs-export 2>/dev/null || mkdir -p /tmp/kcal-logs-export"
    rsync -az "${SSH_TARGET}:/tmp/kcal-logs-export/" "${LOCAL_LOGS_DIR}/"
    ssh_cmd "rm -rf /tmp/kcal-logs-export"

    # Also grab recent docker stdout/stderr logs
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
    exit 1
    ;;
esac
