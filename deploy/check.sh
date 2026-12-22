#!/usr/bin/env bash
#
# Is this build really being served?   deploy/check.sh <site URL> <commit>
# For the test site, TEST_PASSWORD must be set.
set -euo pipefail
URL=${1%/}
COMMIT=$2
fail() { echo "::error::$*" >&2; exit 1; }
get() { curl -sS --max-time 20 "$@"; }
# The password goes to curl through a pipe, never on its command line.
signed_in() {
  if [[ -z ${TEST_PASSWORD:-} ]]; then get "$@"; return; fi
  printf 'user = "preview:%s"\n' "$(printf '%s' "$TEST_PASSWORD" | sed 's/[\\"]/\\&/g')" | get -K - "$@"
}

if [[ -n ${TEST_PASSWORD:-} ]]; then
  code=$(get -o /dev/null -w '%{http_code}' "$URL/") || fail "$URL can't be reached."
  [[ $code == 401 ]] || fail "$URL should ask for a password, but answered $code."
fi
for try in 1 2 3 4 5 6; do
  live=$(signed_in "$URL/version.txt" || true)
  [[ $live == "$COMMIT" ]] && break
  [[ $try == 6 ]] && fail "$URL isn't serving this build (commit $COMMIT)."
  sleep "${CHECK_WAIT:-5}"
done
type=$(signed_in -o /dev/null -w '%{content_type}' "$URL/games/doom/rdoom.wasm")
[[ $type == application/wasm* ]] || fail "The games' files are served as '$type', not application/wasm."
echo "$URL is serving $COMMIT."
