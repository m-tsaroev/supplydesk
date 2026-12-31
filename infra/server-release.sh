#!/usr/bin/env bash
# Runs on the VM. Never builds images or edits the server-side .env.
set -Eeuo pipefail
mode=${1:?Usage: server-release.sh deploy|rollback DEPLOY_PATH [IMAGE] [STAGING]}
cd "${2:?Set deployment directory}"
root=$PWD
mkdir -p .deploy
exec 9>.deploy/release.lock
flock -w 300 9 || { echo 'Another release holds the server lock.' >&2; exit 1; }

stage=validation
activated=false
old_image=$(cat .deploy/current-image 2>/dev/null || true)
compose() { docker compose --env-file "$root/.env" -f "$root/compose.yaml" "$@"; }
diagnostics() {
  status=$?
  trap - ERR
  set +e
  echo "::error::Release failed during $stage (exit $status)." >&2
  compose ps
  compose logs --tail=80 client nginx certbot
  if [ "$activated" = true ] && [ -n "$old_image" ]; then
    echo 'Restoring the last healthy client image...' >&2
    export CLIENT_IMAGE=$old_image
    if compose up -d --no-deps --no-build --pull never --wait --wait-timeout 180 client &&
       compose exec -T nginx sh /config/reload.sh; then
      echo 'Previous client image restored.' >&2
    else
      echo '::error::Automatic restore failed; inspect Docker logs and run manual rollback.' >&2
    fi
  fi
  exit "$status"
}
trap diagnostics ERR

if [ "$mode" = rollback ]; then
  image=${3:-$(cat .deploy/previous-image)}
elif [ "$mode" = deploy ]; then
  image=${3:?Set published image}
else
  echo 'Expected deploy or rollback.' >&2; exit 1
fi
[[ "$image" =~ ^ghcr\.io/[a-z0-9._/-]+:[a-f0-9]{40}$ ]] || {
  echo 'Expected ghcr.io/owner/package:<full commit SHA>.' >&2; exit 1;
}
export CLIENT_IMAGE=$image
[ -r .env ] || { echo 'Missing readable server-side .env.' >&2; exit 1; }

if [ "$mode" = deploy ]; then
  incoming=${4:?Set uploaded infrastructure path}
  [[ "$incoming" == "$root"/.incoming.* && -d "$incoming" ]]
  # Pull before changing the active infrastructure or running containers.
  stage='image pull (check GHCR package visibility if denied)'
  docker compose --env-file "$root/.env" -f "$incoming/compose.yaml" config --quiet
  docker compose --env-file "$root/.env" -f "$incoming/compose.yaml" pull client
  docker compose --env-file "$root/.env" -f "$incoming/compose.yaml" pull --policy missing nginx certbot
  stage='infrastructure installation'
  nginx_changed=false
  certbot_changed=false
  if [ -f infra/nginx/start.sh ] && ! cmp -s infra/nginx/start.sh "$incoming/infra/nginx/start.sh"; then nginx_changed=true; fi
  if [ -f infra/certbot/renew.sh ] && ! cmp -s infra/certbot/renew.sh "$incoming/infra/certbot/renew.sh"; then certbot_changed=true; fi
  # Update files inside existing bind-mount directories, never replace directories.
  mkdir -p infra/nginx infra/certbot
  rsync -a "$incoming/infra/nginx/" infra/nginx/
  rsync -a "$incoming/infra/certbot/" infra/certbot/
  cp "$incoming/compose.yaml" compose.yaml
  cp "$incoming/infra/server-release.sh" infra/server-release.sh
else
  stage='rollback image pull'
  compose pull client
  nginx_changed=false
  certbot_changed=false
fi

stage='client health check'
activated=true
compose up -d --no-deps --no-build --pull never --wait --wait-timeout 180 client
stage='infrastructure startup'
# No dependency recreation cascade when only the client image changes.
compose up -d --no-deps --no-build --pull never --wait --wait-timeout 60 nginx certbot
if [ "$nginx_changed" = true ]; then compose restart nginx; fi
if [ "$certbot_changed" = true ]; then compose restart certbot; fi
stage='Nginx configuration and upstream refresh'
# Nginx must re-resolve client:3000 after a container IP change.
compose exec -T nginx sh /config/reload.sh

compose ps
stage='recording successful release'
if [ -n "$old_image" ] && [ "$old_image" != "$image" ]; then
  printf '%s\n' "$old_image" > .deploy/previous-image.tmp
  mv .deploy/previous-image.tmp .deploy/previous-image
fi
printf '%s\n' "$image" > .deploy/current-image.tmp
mv .deploy/current-image.tmp .deploy/current-image
if [ "$mode" = deploy ]; then rm -rf -- "$incoming"; fi
echo "Healthy client release: $image"
