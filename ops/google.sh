#!/usr/bin/env bash
# Turns on "Continue with Google": sudo bash /docker/xcalibruh/src/ops/google.sh
# It asks for the client ID and secret of a Google Cloud OAuth client (type: Web application) and checks them with
# Google before saving. Run it again to change them. "google.sh off" turns the button off.
set -euo pipefail
. "$(dirname "$(readlink -f "$0")")/lib.sh"
[ "$(id -u)" = 0 ] || die "run it with sudo"
[ -n "$(get API_DOMAIN)" ] || die "Xcalibruh isn't set up in $DIR"
exec 9> "$DIR/.lock"; flock -w 900 9 || die "an update is still running"
grep -q GOOGLE_ON "$SRC/ops/docker-compose.yml" || die "this version doesn't have it yet"
BACK=https://$(get API_DOMAIN)/auth/v1/callback

if [ "${1:-}" = off ]; then
  put GOOGLE_ON false; dc up -d --no-deps auth; say "Google sign-in is off"; exit 0
fi

say "Google: the client's redirect URI must be exactly $BACK"
read -rp "  Client ID (ends in .apps.googleusercontent.com): " id < /dev/tty
read -rsp "  Client secret (nothing shows while you paste): " secret < /dev/tty; echo
id=$(printf %s "$id" | tr -d '[:space:]'); secret=$(printf %s "$secret" | tr -d '[:space:]')
[[ "$id" =~ ^[A-Za-z0-9-]+\.apps\.googleusercontent\.com$ ]] || die "that isn't a client ID. Nothing was changed"
[[ "$secret" =~ ^[A-Za-z0-9_-]{10,}$ ]] || die "that isn't a client secret. Nothing was changed"

# A made-up code: Google answers invalid_grant when the client, secret and redirect are right.
# The secret goes in through a pipe, not the command line, where other users could see it.
said=$(printf 'client_id=%s&client_secret=%s&grant_type=authorization_code&code=check&redirect_uri=%s' "$id" "$secret" "$BACK" |
  curl -s -m 20 --data @- https://oauth2.googleapis.com/token | python3 -c 'import json,sys; print(json.load(sys.stdin).get("error",""))' || true)
case "$said" in
  invalid_grant) ;;
  redirect_uri_mismatch) die "Google knows the client, but not its redirect URI. Add $BACK to it, wait a few minutes and run this again. Nothing was changed" ;;
  invalid_client | unauthorized_client) die "Google doesn't accept that ID and secret together. Copy both again. Nothing was changed" ;;
  *) die "Google answered '${said:-nothing}'. Nothing was changed" ;;
esac

put GOOGLE_CLIENT_ID "$id"; put GOOGLE_SECRET "$secret"; put GOOGLE_ON true
dc up -d --no-deps auth
for _ in $(seq 1 20); do
  curl -fsS -m 5 "https://$(get API_DOMAIN)/auth/v1/settings" -H "apikey: $(get ANON_KEY)" 2>/dev/null | grep -q '"google":true' &&
    { say "done: Google sign-in is on. The button shows within 5 minutes"; exit 0; }
  sleep 2
done
die "saved, but sign-in didn't come back. Look at: docker logs xcalibruh-auth-1"
