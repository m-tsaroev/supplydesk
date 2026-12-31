#!/bin/sh
set -eu
trap 'exit 0' TERM INT
while :; do
    # No certificates exist until the initial certonly command in README.
    if ! certbot renew --webroot --webroot-path /var/www/certbot --non-interactive; then
        echo 'Certificate renewal failed; see Certbot logs. Will retry in 12 hours.' >&2
    fi
    sleep 43200 &
    wait $! || true
done
