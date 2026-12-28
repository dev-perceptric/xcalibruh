#!/usr/bin/env bash
# Sends Xcalibruh's emails through Claritia, our own email service, sign-in codes included. Claritia runs on this server
# too, so this makes everything there: a workspace of its own, the sender, the sending domain, the key and the webhook.
# It lists the DNS records to add, waits until they're found and sends one email to try. Then it saves the key, restarts
# the app, has sign-in ask the app to send its emails, and sends one real sign-in code. Safe to stop and run again: it
# goes on where it was.
#   sudo bash /docker/xcalibruh/src/ops/emails.sh
#   sudo bash /docker/xcalibruh/src/ops/emails.sh new-keys     replaces the key and the secrets
#   sudo bash /docker/xcalibruh/src/ops/emails.sh off          back to the mailbox (SMTP) it had before
set -euo pipefail
umask 077
. "$(dirname "$(readlink -f "$0")")/lib.sh"

main() {
  [ "$(id -u)" = 0 ] || [ -n "${EMAILS_ANSWERS:-}" ] || stop "run it with sudo."
  [ -f "$DIR/.env" ] || stop "Xcalibruh isn't set up here yet (ops/setup.sh)."
  site=https://$(get DOMAIN)
  if [ "${1:-}" = off ]; then
    [ -n "$(get SMTP_PASS)" ] || stop "there's no mailbox to go back to, so sign-up emails would stop."
    lock
    put CLARITIA_API_KEY ""; put SIGNIN_HOOK_ON false
    restart auth
    restart xcalibruh-web
    say "Claritia is off. Emails go through $(get SMTP_HOST) again."
    return
  fi
  exec 7< "${EMAILS_ANSWERS:-/dev/tty}"
  api=${CLARITIA_URL:-https://app.tryclaritia.com}
  claritia=$(container claritia-intel)
  [ -n "$claritia" ] || stop "Claritia isn't running on this server (no claritia-intel container)."
  docker exec "$claritia" test -f worker-intel/product.ts || stop "Claritia here is too old for this. Update it, then run this again."
  auth=$(dc ps -q auth)
  [ -n "$auth" ] && [ -n "$(dc ps -q xcalibruh-web)" ] || stop "Xcalibruh isn't all running here (its app and its sign-in)."
  # An app from before this has no address for sign-in to call. It answers a call with no signature with 401.
  [ "$(status "$site/api/email/signin")" = 401 ] || stop "the app at $site is too old for this, or isn't up. It updates itself every 5 minutes; then run this again."
  docker exec "$auth" wget -q -O /dev/null "$site/api/health" || stop "sign-in can't reach $site from its container."

  account=$(ask "Email you sign in to Claritia with")
  from=$(ask "Address the emails come from" "hello@$(get DOMAIN)")

  say "Setting up Claritia"
  shown=
  started=$SECONDS
  while :; do
    # A moment without an answer is no reason to stop waiting, but the first answer has to come.
    if ! told=$(docker exec "$claritia" node worker-intel/product.ts connect Xcalibruh "$account" "$from" 2>&1 7<&-); then
      [ -n "$shown" ] || stop "$(tail -n 1 <<< "$told")"
      told=
    fi
    [ "$(one ready)" != yes ] || break
    now=$(grep -P '^(record|error)\t' <<< "$told" || true)
    if [ -n "$now" ] && [ "$now" != "$shown" ]; then
      shown=$now
      records
    fi
    [ $((SECONDS - started)) -lt "${LIMIT:-7200}" ] || stop "the records weren't found within two hours. New ones can take a day. Run this again later: it goes on from here."
    sleep "${EVERY:-20}"
  done
  echo "Verified: $(one domain)"

  key=$(get CLARITIA_API_KEY)
  secret=$(get CLARITIA_WEBHOOK_SECRET)
  hook=$(get SEND_EMAIL_HOOK_SECRET)
  if [ -z "$key" ] || [ -z "$secret" ] || [ -z "$hook" ] || [ "${1:-}" = new-keys ]; then
    say "Making the key"
    told=$(docker exec "$claritia" node worker-intel/product.ts keys Xcalibruh "$account" "$site/api/email/events" 2>&1 7<&-) || stop "$(tail -n 1 <<< "$told")"
    key=$(one key)
    secret=$(one secret)
    hook="v1,whsec_$(openssl rand -base64 32)"
    [ -n "$key" ] && [ -n "$secret" ] || stop "Claritia gave no key. Run this again with new-keys."
  fi

  say "Sending an email to $account"
  answer=$(printf 'Authorization: Bearer %s\n' "$key" | curl -sS -m 30 -H @- -H 'Content-Type: application/json' -w '\n%{http_code}' \
    -d "{\"email\":\"product\",\"from_name\":\"Xcalibruh\",\"to\":\"$account\",\"subject\":\"Xcalibruh emails are on\",\"html\":\"<p>This is a test. Xcalibruh can send through Claritia.</p>\",\"text\":\"This is a test. Xcalibruh can send through Claritia.\"}" \
    "$api/api/v1/emails/send") || stop "Claritia at $api didn't answer. Run this again."
  case "$(tail -n 1 <<< "$answer")" in 2*) ;; *) stop "the test didn't go: $(head -n 1 <<< "$answer" | cut -c1-300) Run this again with new-keys." ;; esac
  ! grep -q '"status":"suppressed"' <<< "$answer" || stop "Claritia has $account on its blocked list, so nothing was sent."

  # Only a key that works is saved.
  say "Turning emails on"
  lock
  put CLARITIA_API_KEY "$key"
  put CLARITIA_WEBHOOK_SECRET "$secret"
  put SEND_EMAIL_HOOK_SECRET "$hook"
  restart xcalibruh-web
  put SIGNIN_HOOK_ON true
  restart auth
  flock -u 9

  url=https://$(get API_DOMAIN)
  public=$(get ANON_KEY)
  say "Asking for a sign-in code for $account"
  for _ in $(seq 20); do
    [ "$(curl -s -m 10 -o /dev/null -w '%{http_code}' -H "apikey: $public" "$url/auth/v1/health" || true)" != 200 ] || break
    sleep "${EVERY:-3}"
  done
  # Never makes an account: only an address that has one gets a code.
  answer=$(curl -sS -m 30 -H "apikey: $public" -H 'Content-Type: application/json' -w '\n%{http_code}' -d "{\"email\":\"$account\",\"create_user\":false}" "$url/auth/v1/otp") || stop "the sign-in service didn't answer. Run this again."
  case "$(tail -n 1 <<< "$answer")" in
    2*) echo "Sent. It should be in your inbox within a minute. If it isn't, look in spam." ;;
    *)
      if grep -qE 'otp_disabled|not allowed for otp|user_not_found' <<< "$answer"; then
        echo "$account has no Xcalibruh account, so no code was sent. Try signing in at $site with one that does."
      elif grep -qi captcha <<< "$answer"; then
        echo "The bot check is on, so this script can't ask for one. Try it yourself: $site/login, then the sign-in link."
      else
        stop "emails are on, but the sign-in code didn't go: $(head -n 1 <<< "$answer" | cut -c1-300)"
      fi
      ;;
  esac
  say "Emails are on."
}

# An update every 5 minutes uses the same files, so not at the same time.
lock() { exec 9> "$DIR/.lock"; flock -w 900 9 || stop "an update is still running. Run this again in a few minutes."; }
# Starts these services again with the settings as they are now, and waits for the app.
restart() {
  dc up -d --no-deps "$@" 7<&- 9<&- || stop "it didn't restart. The lines above say why."
  for _ in $(seq 40); do
    [ "$(status "$site/api/email/signin")" != 401 ] || return 0
    sleep "${EVERY:-3}"
  done
  stop "the app didn't come back after its restart. Read: docker logs --tail 50 xcalibruh-xcalibruh-web-1"
}

# The records as a registrar asks for them, with how each one is doing.
records() {
  problem=$(one error)
  [ -z "$problem" ] || say "Claritia says: $problem"
  grep -q '^record' <<< "$now" || return 0
  servers=$(one nameservers)
  say "Add these DNS records for $(one zone)${servers:+ (its DNS is run by $servers)}. Keep the ones that are there already:"
  while IFS=$'\x1f' read -r _ state type name value priority seen; do
    case "$state" in verified) state=found ;; wrong) state="wrong, now: $seen" ;; *) state="not found yet" ;; esac
    printf '\n  %-9s %s\n  %-9s %s\n' Type "$type" Name "$name"
    [ -z "$priority" ] || printf '  %-9s %s\n' Priority "$priority"
    printf '  %-9s %s\n  %-9s %s\n' Value "$value" Status "$state"
  done < <(grep '^record' <<< "$now" | tr '\t' '\037')
  printf '\nLooking for them every %s seconds. Leave this open, or press Ctrl+C and run this again later.\n' "${EVERY:-20}"
}

# The running container of an image.
container() {
  docker ps -q | xargs -r docker inspect -f '{{.Id}} {{.Config.Image}}' | awk -v image="$1" '$2 ~ "(^|/)" image "([:@]|$)" { print $1; exit }'
}
status() { curl -s -m 10 -o /dev/null -w '%{http_code}' -X POST -d '{}' "$1" || true; }
one() { sed -n "s/^$1\t//p" <<< "$told" | head -n 1; }
ask() {
  while :; do
    printf '%s%s: ' "$1" "${2:+ [$2]}" >&2
    read -r answer <&7 || stop "an answer is needed."
    answer=$(tr -d '[:space:]' <<< "${answer:-${2:-}}")
    # No quotes or backslashes: the address also goes in the test email.
    [[ "$answer" =~ ^[^@\'\"\\]+@[^@\'\"\\]+[.][^@\'\"\\]+$ ]] && { echo "$answer"; return; }
    echo "That isn't an email address." >&2
  done
}
say() { printf '\n%s\n' "$*"; }
stop() { printf '\nStopped: %s\n' "$*" >&2; exit 1; }
main "$@"
