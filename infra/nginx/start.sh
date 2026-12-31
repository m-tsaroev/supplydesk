#!/bin/sh
set -eu

cert_dir=/etc/letsencrypt/live/supply.tsaroev.ru
fingerprint() {
    if [ -s "$cert_dir/fullchain.pem" ] && [ -s "$cert_dir/privkey.pem" ]; then
        cat "$cert_dir/fullchain.pem" "$cert_dir/privkey.pem" | sha256sum
    else
        printf 'pending'
    fi
}
configure() {
    if [ -s "$cert_dir/fullchain.pem" ] && [ -s "$cert_dir/privkey.pem" ]; then
        cp /config/default.conf /etc/nginx/conf.d/default.conf
    else
        cp /config/http.conf /etc/nginx/conf.d/default.conf
    fi
    nginx -t
}

configure
previous=$(fingerprint)
# The watcher applies new certificates without access to the Docker socket.
(
    while sleep 60; do
        current=$(fingerprint)
        if [ "$current" != "$previous" ]; then
            if configure && nginx -s reload; then
                previous=$current
            fi
        fi
    done
) &
exec nginx -g 'daemon off;'
