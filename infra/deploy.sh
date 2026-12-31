#!/usr/bin/env bash
set -Eeuo pipefail

stage="configuration validation"
fail() {
  printf '::error::%s\n' "$1" >&2
  exit 1
}
trap 'status=$?; printf "::error::Deploy failed during %s (exit code %s). See the message above.\n" "$stage" "$status" >&2; exit "$status"' ERR

: "${DEPLOY_HOST:?Set DEPLOY_HOST secret}"
: "${DEPLOY_USER:?Set DEPLOY_USER secret}"
: "${DEPLOY_SSH_KEY:?Set DEPLOY_SSH_KEY secret}"
: "${DEPLOY_KNOWN_HOSTS:?Set DEPLOY_KNOWN_HOSTS secret}"
: "${DEPLOY_PORT:?Set DEPLOY_PORT variable}"
: "${DEPLOY_PATH:?Set DEPLOY_PATH variable}"

# Keep SSH destinations and the dedicated deployment directory unambiguous.
[[ "$DEPLOY_HOST" =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]*$ ]] ||
  fail "DEPLOY_HOST must contain only an IPv4 address or hostname, without https://, user, port, path or whitespace."
[[ "$DEPLOY_USER" =~ ^[a-zA-Z_][a-zA-Z0-9_-]*$ ]] ||
  fail "DEPLOY_USER must contain only the SSH username, without @host or whitespace."
[[ "$DEPLOY_PORT" =~ ^[0-9]{1,5}$ ]] ||
  fail "DEPLOY_PORT must be an integer between 1 and 65535."
(( 10#$DEPLOY_PORT >= 1 && 10#$DEPLOY_PORT <= 65535 )) ||
  fail "DEPLOY_PORT must be an integer between 1 and 65535."
[[ "$DEPLOY_PATH" =~ ^/([a-zA-Z0-9_-]+/)+[a-zA-Z0-9_-]+$ ]] ||
  fail "DEPLOY_PATH must be a dedicated absolute path such as /opt/supplydesk, without spaces or a trailing slash."

stage="SSH setup"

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
stage="server prerequisites over SSH"
echo "Checking SSH connection and server prerequisites..."
ssh "${ssh_options[@]}" "$destination" "bash -s -- '$DEPLOY_PATH'" <<'PREFLIGHT'
set -euo pipefail
fail() {
  printf '::error::%s\n' "$1" >&2
  exit 1
}
deploy_path=$1
[ -d "$deploy_path" ] ||
  fail "Deployment directory does not exist on the VM. Create DEPLOY_PATH and give the SSH user ownership before deploying."
[ -w "$deploy_path" ] && [ -x "$deploy_path" ] ||
  fail "The SSH user cannot write to or access DEPLOY_PATH on the VM. Fix directory ownership or permissions."
[ -f "$deploy_path/.env" ] ||
  fail "Missing .env in DEPLOY_PATH on the VM. Create it from .env.example and set CERTBOT_EMAIL. CI never uploads .env."
[ -r "$deploy_path/.env" ] ||
  fail "The SSH user cannot read the server-side .env file. Fix its ownership or permissions."
command -v rsync >/dev/null ||
  fail "rsync is not installed on the VM. Install it before deploying."
command -v docker >/dev/null ||
  fail "Docker is not installed or is unavailable in the SSH user's PATH."
docker compose version ||
  fail "Docker Compose v2 is unavailable. Install the Docker Compose plugin on the VM."
docker info >/dev/null ||
  fail "Docker daemon is unavailable or the SSH user cannot access it. Check the daemon and the user's Docker permissions."
echo "Server prerequisites passed."
PREFLIGHT

stage="source synchronization"
echo "Synchronizing the verified source code..."

printf -v rsync_ssh '%q ' ssh "${ssh_options[@]}"
rsync -az --delete \
  --exclude='.git/' \
  --include='.env.example' --exclude='.env' --exclude='.env.*' \
  --exclude='node_modules/' --exclude='.next/' \
  --exclude='.agents/' --exclude='.aws/' --exclude='.codex/' \
  -e "$rsync_ssh" ./ "$destination:$DEPLOY_PATH/"

stage="remote Docker build and startup"
echo "Building and starting production containers..."
ssh "${ssh_options[@]}" "$destination" "bash -s -- '$DEPLOY_PATH'" <<'REMOTE'
set -euo pipefail
cd "$1"
docker compose config --quiet
docker compose up -d --build --force-recreate --wait --wait-timeout 180
docker compose exec -T nginx nginx -t
docker compose ps
REMOTE
