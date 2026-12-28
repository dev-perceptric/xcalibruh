#!/usr/bin/env bash
# Puts the newest version of main live. setup.sh runs it every 5 minutes; by hand: sudo /docker/xcalibruh/src/ops/deploy.sh
# A version goes live only after GitHub's checks (test and build) passed on it. One that failed here isn't tried again
# until there's a newer one. It only touches Xcalibruh's own containers.
set -euo pipefail
. "$(dirname "$(readlink -f "$0")")/lib.sh"
[ "$(id -u)" = 0 ] || die "run it with sudo"
exec 9> "$DIR/.lock"
flock -n 9 || exit 0

REPO=$(get REPO); REPO=${REPO:-dev-perceptric/xcalibruh}
git -C "$SRC" fetch -q origin main
want=$(git -C "$SRC" rev-parse origin/main)
[ "$want" != "$(cat "$DIR/live" 2>/dev/null)" ] || exit 0
[ "$want" != "$(cat "$DIR/failed" 2>/dev/null)" ] || exit 0

curl -fsS -m 20 "https://api.github.com/repos/$REPO/commits/$want/check-runs" | python3 -c '
import json, sys
runs = {r["name"]: r["conclusion"] for r in json.load(sys.stdin)["check_runs"] if r["name"] in ("test", "build")}
sys.exit(0 if runs == {"test": "success", "build": "success"} else 1)' || exit 0

room || die "not enough free memory to build right now; trying again in 5 minutes"
# A backup first: a new version may change the database.
"$SRC/ops/backup.sh" || die "the backup didn't work, so nothing was changed"
git -C "$SRC" reset -q --hard "$want"
# From the new version's own files.
if ! bash -c '. "$1"; release' _ "$SRC/ops/lib.sh"; then
  echo "$want" > "$DIR/failed"
  die "${want:0:7} isn't live"
fi
