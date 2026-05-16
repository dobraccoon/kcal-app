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

install_nginx_conf() {
  echo "==> Checking nginx config for /kcal..."
  if ssh_cmd "grep -rq 'kcal.conf' /etc/nginx/sites-enabled/ /etc/nginx/conf.d/ 2>/dev/null"; then
    echo "    Nginx include already configured. Reloading..."
    ssh_cmd "sudo systemctl reload nginx 2>/dev/null || true"
  else
    echo ""
    echo "    ┌─────────────────────────────────────────────────────────────┐"
    echo "    │ FIRST-TIME SETUP: Add this line inside your server {} block │"
    echo "    │ in /etc/nginx/sites-enabled/default (or your site config):  │"
    echo "    │                                                             │"
    echo "    │   include ${REMOTE_DIR}/nginx/kcal.conf;                    │"
    echo "    │                                                             │"
    echo "    │ Then run:                                                   │"
    echo "    │   sudo nginx -t && sudo systemctl reload nginx              │"
    echo "    └─────────────────────────────────────────────────────────────┘"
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

    install_nginx_conf

    echo ""
    echo "==> Deploy complete!"
    echo "    UI:  http://${REMOTE_HOST}/kcal"
    echo "    API: http://${REMOTE_HOST}:8083/api"
    ;;

  *)
    echo "Usage: ./deploy.sh [deploy|start|stop]"
    echo ""
    echo "  deploy  - Full deploy: sync, rebuild, restart (default)"
    echo "  start   - Start existing containers"
    echo "  stop    - Stop running containers"
    exit 1
    ;;
esac
