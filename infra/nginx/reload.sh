#!/bin/sh
set -eu
if [ -s /etc/letsencrypt/live/supply.tsaroev.ru/fullchain.pem ] &&
   [ -s /etc/letsencrypt/live/supply.tsaroev.ru/privkey.pem ]; then
    cp /config/default.conf /etc/nginx/conf.d/default.conf
else
    cp /config/http.conf /etc/nginx/conf.d/default.conf
    echo 'TLS certificate is missing: HTTPS is not ready. Follow the initial issuance steps in README.' >&2
fi
nginx -t
nginx -s reload
