#!/usr/bin/env bash
# Puts Xcalibruh on a server that already runs Docker and Traefik. Run it again any time: it keeps every secret and
# asks only for what's still missing.
#   curl -fsSL https://raw.githubusercontent.com/dev-perceptric/xcalibruh/main/ops/setup.sh -o xcalibruh-setup.sh
#   sudo bash xcalibruh-setup.sh
# Everything goes in /docker/xcalibruh. Other apps, their databases and Traefik's own settings are only read.
set -euo pipefail
umask 077
DIR=${DIR:-/docker/xcalibruh}
REPO=${REPO:-dev-perceptric/xcalibruh}
DOMAIN=${DOMAIN:-xcalibruh.com}
say() { echo "xcalibruh: $*"; }
die() { echo "xcalibruh: STOPPED: $*" >&2; exit 1; }
TTY=${TTY:-/dev/tty}
ask() { local v=""; read -rp "$1: " v < "$TTY"; printf %s "$v" | tr -d '[:space:]'; }
hidden() { local v=""; read -rsp "$1: " v < "$TTY"; echo >&2; printf %s "$v" | tr -d '\r\n'; }

# ─── look first, change nothing ───
[ "$(id -u)" = 0 ] || die "run it with sudo"
for c in docker git curl openssl python3 flock; do command -v $c >/dev/null || die "$c isn't installed"; done
docker compose version >/dev/null 2>&1 || die "docker compose isn't installed"
[ "$(df -Pm /var/lib/docker | awk 'NR==2{print $4}')" -gt 10000 ] || die "less than 10 GB of disk is free"
[ "$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo)" -gt "${NEED_MB:-3000}" ] || die "less than 3 GB of memory is free, and building needs it"

# How the other apps here get their address and certificate.
TRAEFIK=$(docker ps --format '{{.ID}} {{.Image}}' | awk 'tolower($2) ~ /(^|\/)traefik(:|@|$)/{print $1; exit}')
[ -n "$TRAEFIK" ] || die "no running Traefik was found"
eval "$(docker inspect $(docker ps -q) | python3 -c '
import json, re, shlex, sys
all_ = json.load(sys.stdin); traefik = next(c for c in all_ if c["Id"].startswith(sys.argv[1]))
args = " ".join((traefik["Args"] or []) + (traefik["Config"]["Env"] or []))
entry = resolver = http = net = ""
# An app that already has a certificate shows which names to use; the one named "capybaroar" first.
for c in sorted(all_, key=lambda c: "capybaroar" not in c["Name"]):
    labels = {k.lower(): v for k, v in (c["Config"]["Labels"] or {}).items()}
    for k, v in labels.items():
        m = re.fullmatch(r"traefik\.http\.routers\.([^.]+)\.tls\.certresolver", k)
        e = m and labels.get("traefik.http.routers.%s.entrypoints" % m[1])
        if m and not resolver:
            resolver, entry = v, (e or "").split(",")[0]
            net = labels.get("traefik.docker.network", "")
            if not net and traefik["HostConfig"]["NetworkMode"] != "host":
                shared = set(c["NetworkSettings"]["Networks"]) & set(traefik["NetworkSettings"]["Networks"])
                net = sorted(shared)[0] if shared else ""
for name, port in re.findall(r"entrypoints[._]([\w-]+?)[._]address=\S*?:(\d+)", args, re.I):
    if port == "443" and not entry: entry = name
    if port == "80" and not http: http = name
if not resolver:
    m = re.search(r"certificatesresolvers[._]([\w-]+?)[._]", args, re.I); resolver = m[1] if m else ""
host = traefik["HostConfig"]["NetworkMode"] == "host"
if host: net = "xcalibruh-edge"
elif net not in traefik["NetworkSettings"]["Networks"]: net = next((n for n in traefik["NetworkSettings"]["Networks"] if n != "bridge"), "")
print("T_ENTRY=%s T_RESOLVER=%s T_HTTP=%s T_NET=%s" % tuple(map(shlex.quote, (entry, resolver, http or "web", net))))
' "$TRAEFIK")"
[ -n "$T_ENTRY" ] && [ -n "$T_RESOLVER" ] && [ -n "$T_NET" ] || die "couldn't read Traefik's settings (https entry: '${T_ENTRY}', certificates: '${T_RESOLVER}', network: '${T_NET}'). Nothing was changed"
say "Traefik: entry $T_ENTRY, certificates $T_RESOLVER, network $T_NET"

IP4=$(curl -4fsS -m 10 https://api.ipify.org || true)
[ -n "$IP4" ] || die "couldn't find this server's address"
if [ -z "${SKIP_DNS:-}" ]; then
  missing=""
  for h in "$DOMAIN" "www.$DOMAIN" "db.$DOMAIN"; do
    # Asked at a public resolver, so an old answer kept on this server doesn't matter.
    curl -fsS -m 10 "https://dns.google/resolve?name=$h&type=A" | grep -qF "\"$IP4\"" || missing="$missing $h"
  done
  [ -z "$missing" ] || die "these don't point here yet:$missing
  At your domain company, remove the parking records and add three A records, each with the value $IP4:
      @     www     db
  It can take a few minutes. Then run this again. Nothing was changed"
fi

# ─── the code ───
mkdir -p "$DIR"; chmod 750 "$DIR"
# Readable files: they're copied into the app's image, which doesn't run as root. $DIR itself stays closed.
[ -d "$DIR/src/.git" ] || (umask 022; git clone -q "${CLONE_URL:-https://github.com/$REPO.git}" "$DIR/src")
exec 9> "$DIR/.lock"; flock -w 900 9 || die "an update is still running"
. "$DIR/src/ops/lib.sh"

# ─── secrets, made here once and never shown ───
touch "$DIR/.env" "$DIR/app.env"; chmod 600 "$DIR/.env" "$DIR/app.env"
keep() { [ -n "$(get "$1")" ] || put "$1" "$2"; }
jwt() {
  local b h p
  b() { openssl base64 -A | tr '+/' '-_' | tr -d '='; }
  h=$(printf '{"alg":"HS256","typ":"JWT"}' | b)
  p=$(printf '{"role":"%s","iss":"supabase","iat":%s,"exp":%s}' "$1" "$(date +%s)" "$(($(date +%s) + 315360000))" | b)
  # The key goes in through the environment, not the command line, where other users could see it.
  printf '%s.%s.%s' "$h" "$p" "$(K=$(get JWT_SECRET) H=$h P=$p python3 -c 'import base64,hashlib,hmac,os; e=os.environ; print(base64.urlsafe_b64encode(hmac.new(e["K"].encode(),(e["H"]+"."+e["P"]).encode(),hashlib.sha256).digest()).rstrip(b"=").decode())')"
}
keep POSTGRES_PASSWORD "$(openssl rand -hex 24)"
keep JWT_SECRET "$(openssl rand -hex 32)"
keep ANON_KEY "$(jwt anon)"
keep SERVICE_ROLE_KEY "$(jwt service_role)"
keep TOKEN_KEY "$(openssl rand -base64 32)"
put REPO "$REPO"; put DOMAIN "$DOMAIN"; put API_DOMAIN "db.$DOMAIN"
put TRAEFIK_ENTRY "$T_ENTRY"; put TRAEFIK_RESOLVER "$T_RESOLVER"; put TRAEFIK_HTTP "$T_HTTP"; put TRAEFIK_NETWORK "$T_NET"
put SELF_IPS "$(printf '%s\n' "$IP4" $(ip -6 -o addr show scope global 2>/dev/null | awk '{sub(/\/.*/,"",$4); print $4}') | paste -sd,)"

# ─── the two things only you have ───
if ! grep -q '^POSTFORME_API_KEY=.' "$DIR/app.env"; then
  say "Post for Me: the key of the project made for Xcalibruh. Its redirect URL must be https://$DOMAIN/integrations/social/x"
  k=$(hidden "  Key (nothing shows while you paste; Enter to skip)")
  if [ -n "$k" ]; then
    [[ "$k" =~ ^[A-Za-z0-9._-]{16,}$ ]] || die "that doesn't look like a key. Run this again"
    code=$(printf 'header = "Authorization: Bearer %s"\n' "$k" | curl -s -o /dev/null -m 20 -w '%{http_code}' -K - "https://api.postforme.dev/v1/social-accounts?limit=1" || true)
    [ "$code" = 200 ] || die "Post for Me answered $code to that key. Run this again"
    { grep -v '^POSTFORME_API_KEY=' "$DIR/app.env" || true; echo "POSTFORME_API_KEY=$k"; } > "$DIR/app.env.new"; chmod 600 "$DIR/app.env.new"; mv "$DIR/app.env.new" "$DIR/app.env"
    say "the key works"
  fi
fi
# Emails through Claritia (ops/emails.sh) need no mailbox here.
if [ -z "$(get SMTP_PASS)$(get CLARITIA_API_KEY)" ]; then
  say "Email, for sign-up and password emails. Skip it for now and sign-ups stay closed, except the account you make below"
  u=$(ask "  Mailbox, like hello@$DOMAIN (Enter to skip)")
  if [ -n "$u" ]; then
    h=$(ask "  Its SMTP server (Enter for smtp.purelymail.com)")
    p=$(hidden "  Its password (nothing shows)")
    case "$u$h$p" in *[\'\"\$\\\ ]*) die "a quote, space, \$ or backslash in the password doesn't work here. Pick another password" ;; esac
    [ -n "$p" ] || die "no password was entered"
    put SMTP_HOST "${h:-smtp.purelymail.com}"; put SMTP_PORT 465; put SMTP_USER "$u"; put SMTP_PASS "$p"
  fi
fi
if [ -n "$(get SMTP_PASS)$(get CLARITIA_API_KEY)" ]; then put SIGNUPS_CLOSED false; else
  put SIGNUPS_CLOSED true; put SMTP_HOST ""; put SMTP_PORT 465; put SMTP_USER "hello@$DOMAIN"; put SMTP_PASS ""
fi

# ─── start it ───
docker network inspect "$T_NET" >/dev/null 2>&1 || docker network create "$T_NET" >/dev/null
say "starting the database"
dc up -d --wait db
# These users come with the image; this gives them this server's password.
for r in authenticator supabase_auth_admin supabase_storage_admin; do
  printf "alter user %s with password '%s';\n" "$r" "$(get POSTGRES_PASSWORD)" | dc exec -T db psql -q -v ON_ERROR_STOP=1 -U supabase_admin -d postgres
done
# Sign-in and file storage make their own tables first; ours refer to them.
dc up -d auth rest storage xcalibruh-api
for i in $(seq 1 60); do
  [ "$(sql -Atc "select (to_regclass('auth.mfa_factors') is not null and to_regclass('storage.objects') is not null)::int")" = 1 ] && break
  [ "$i" -lt 60 ] || die "sign-in or storage didn't start: docker logs xcalibruh-auth-1"
  sleep 2
done
sleep 5
release || die "it didn't start. The reason is above. Run this again to retry; nothing is lost"

# ─── your account, while sign-ups are closed ───
if [ "$(get SIGNUPS_CLOSED)" = true ] && [ "$(sql -Atc 'select count(*) from auth.users')" = 0 ]; then
  say "Your account in Xcalibruh"
  e=$(ask "  Email"); p=$(hidden "  Password, 8 or more characters (nothing shows)")
  E="$e" P="$p" python3 -c 'import json,os; print(json.dumps({"email":os.environ["E"],"password":os.environ["P"],"email_confirm":True}))' |
    dc exec -T xcalibruh-web node -e '
      let b = ""; process.stdin.on("data", (d) => (b += d)).on("end", async () => {
        const r = await fetch("http://auth:9999/admin/users", { method: "POST", headers: { Authorization: "Bearer " + process.env.SUPABASE_SERVICE_ROLE_KEY, "Content-Type": "application/json" }, body: b });
        if (!r.ok) { console.error((await r.text()).slice(0, 200)); process.exit(1); }
      });' || die "the account wasn't made. Run this again to retry"
fi

# ─── updates every 5 minutes, a backup every night ───
cat > /etc/cron.d/xcalibruh <<C
# Written by Xcalibruh's ops/setup.sh. Delete this file to stop updates and backups.
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
*/5 * * * * root bash $DIR/src/ops/deploy.sh >> $DIR/deploy.log 2>&1
41 2 * * * root bash $DIR/src/ops/backup.sh >> $DIR/deploy.log 2>&1
C
chmod 644 /etc/cron.d/xcalibruh

for _ in $(seq 1 24); do
  code=$(curl -s -o /dev/null -m 10 -w '%{http_code}' ${CURL_TEST:-} "https://$DOMAIN/api/health" || true)
  [ "$code" = 200 ] && { say "done: https://$DOMAIN is live"; exit 0; }
  sleep 5
done
die "the app runs, but https://$DOMAIN answers '$code' from here. The certificate can take a minute: try it in your browser"
