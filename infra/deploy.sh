#!/usr/bin/env bash
set -euo pipefail

: "${DEPLOY_HOST:?Set DEPLOY_HOST secret}"
: "${DEPLOY_USER:?Set DEPLOY_USER secret}"
: "${DEPLOY_SSH_KEY:?Set DEPLOY_SSH_KEY secret}"
: "${DEPLOY_KNOWN_HOSTS:?Set DEPLOY_KNOWN_HOSTS secret}"
: "${DEPLOY_PORT:?Set DEPLOY_PORT variable}"
: "${DEPLOY_PATH:?Set DEPLOY_PATH variable}"

# Keep SSH destinations and the dedicated deployment directory unambiguous.
[[ "$DEPLOY_HOST" =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]*$ ]]
[[ "$DEPLOY_USER" =~ ^[a-zA-Z_][a-zA-Z0-9_-]*$ ]]
[[ "$DEPLOY_PORT" =~ ^[0-9]+$ ]]
[[ "$DEPLOY_PATH" =~ ^/([a-zA-Z0-9_-]+/)+[a-zA-Z0-9_-]+$ ]]

ssh_dir=$(mktemp -d)
trap 'rm -rf "$ssh_dir"' EXIT
chmod 700 "$ssh_dir"
printf '%s\n' "$DEPLOY_SSH_KEY" > "$ssh_dir/key"
printf '%s\n' "$DEPLOY_KNOWN_HOSTS" > "$ssh_dir/known_hosts"
chmod 600 "$ssh_dir/key" "$ssh_dir/known_hosts"

ssh_options=(
  -p "$DEPLOY_PORT"
  -i "$ssh_dir/key"
  -o BatchMode=yes
  -o IdentitiesOnly=yes
  -o StrictHostKeyChecking=yes
  -o "UserKnownHostsFile=$ssh_dir/known_hosts"
  -o ConnectTimeout=15
)
destination="$DEPLOY_USER@$DEPLOY_HOST"

# The server-side .env is provisioned manually and never uploaded from CI.
ssh "${ssh_options[@]}" "$destination" \
  "test -d '$DEPLOY_PATH' && test -f '$DEPLOY_PATH/.env' && command -v rsync >/dev/null && docker compose version"

printf -v rsync_ssh '%q ' ssh "${ssh_options[@]}"
rsync -az --delete \
  --exclude='.git/' \
  --include='.env.example' --exclude='.env' --exclude='.env.*' \
  --exclude='node_modules/' --exclude='.next/' \
  --exclude='.agents/' --exclude='.aws/' --exclude='.codex/' \
  -e "$rsync_ssh" ./ "$destination:$DEPLOY_PATH/"

ssh "${ssh_options[@]}" "$destination" "bash -s -- '$DEPLOY_PATH'" <<'REMOTE'
set -euo pipefail
cd "$1"
docker compose config --quiet
docker compose up -d --build --force-recreate --wait --wait-timeout 180
docker compose exec -T nginx nginx -t
docker compose ps
REMOTE
