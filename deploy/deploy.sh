#!/usr/bin/env bash
#
# Uploads a finished build to one folder on the web host, over SSH.
#   deploy/deploy.sh <test|production> <build folder>
# Run by .github/workflows/deploy.yml; see deploy/README.md.
#
# It only ever touches files it uploaded itself: it keeps a list of them on the server
# (~/.site-deploy/<name>/files) and removes just those a newer build no longer has. Anything
# else in the folder stays. A file it is about to replace on the very first deploy is copied
# to ~/.site-deploy/<name>/replaced-<time>/ first.
#
# Needs: SSH_HOST, SSH_USER, SSH_KNOWN_HOSTS, SSH_PRIVATE_KEY, DEPLOY_PATH; SSH_PORT (22 if
# empty); for test, TEST_PASSWORD.
set -euo pipefail

fail() { echo "::error::$*" >&2; exit 1; }

NAME=${1:-}
BUILD=${2:-}
[[ $NAME == test || $NAME == production ]] || fail "Say what to deploy to: test or production."
[[ -f $BUILD/index.html && -f $BUILD/.htaccess ]] || fail "'$BUILD' isn't a finished build."

for v in SSH_HOST SSH_USER SSH_KNOWN_HOSTS SSH_PRIVATE_KEY DEPLOY_PATH; do
  [[ -n ${!v:-} ]] || fail "$v isn't set for $NAME (see deploy/README.md)."
done
[[ $NAME != test || -n ${TEST_PASSWORD:-} ]] || fail "TEST_PASSWORD isn't set: the test site must have one."
[[ $DEPLOY_PATH =~ ^[A-Za-z0-9._/-]+$ && $DEPLOY_PATH != -* && $DEPLOY_PATH != *..* ]] ||
  fail "DEPLOY_PATH has characters it shouldn't."
# Commercial game data must never be published, whatever built this.
for dir in id1 disc; do
  [[ ! -e $BUILD/games/quake/$dir ]] || fail "The build contains Quake's commercial files (games/quake/$dir)."
done

WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
umask 077
printf '%s\n' "$SSH_PRIVATE_KEY" | tr -d '\r' > "$WORK/key"
printf '%s\n' "$SSH_KNOWN_HOSTS" | tr -d '\r' > "$WORK/known_hosts"
SSH=(ssh -p "${SSH_PORT:-22}" -i "$WORK/key" -o IdentitiesOnly=yes -o BatchMode=yes
  -o StrictHostKeyChecking=yes -o "UserKnownHostsFile=$WORK/known_hosts" -o ConnectTimeout=20)
TARGET="$SSH_USER@$SSH_HOST"
remote() { "${SSH[@]}" "$TARGET" bash -s -- "$@"; }

# Work on a copy, so the build itself is never altered.
SITE=$WORK/site
cp -R "$BUILD" "$SITE"
find "$SITE" -name .DS_Store -delete

# The folder has to exist already (a typo mustn't create one) and mustn't be the account's home.
INFO=$(remote "$DEPLOY_PATH" "$NAME" <<'REMOTE'
set -eu
cd "$1" 2>/dev/null || { echo missing; exit 0; }
here=$(pwd -P); cd; home=$(pwd -P)
case "$home/" in "$here"/*|"${here%/}"/*) echo home; exit 0;; esac
umask 077; mkdir -p "$home/.site-deploy/$2"
[ -f "$home/.site-deploy/$2/files" ] && first=no || first=yes
echo "ok $first $home/.site-deploy/$2"
REMOTE
) || fail "Couldn't connect to the server."
case $INFO in
  missing) fail "The $NAME folder doesn't exist on the server. Create it first, or check DEPLOY_PATH." ;;
  home) fail "DEPLOY_PATH is the whole hosting account, not a website's folder." ;;
esac
read -r OK FIRST STATE <<< "$INFO"
[[ $OK == ok && $STATE == /* ]] || fail "The server gave an unexpected answer."

RSYNC=(rsync -rlcz "--chmod=D755,F644" -e "$(printf '%q ' "${SSH[@]}")")

if [[ $NAME == test ]]; then
  # Private: a password (user name "preview"), and never in search results.
  printf 'preview:%s\n' "$(printf '%s' "$TEST_PASSWORD" | openssl passwd -apr1 -stdin)" > "$WORK/htpasswd"
  # Apache reads this file as the account or as "nobody", depending on the host: it holds
  # only a hash and sits outside every website.
  remote "$STATE" <<'REMOTE'
chmod 711 "$(dirname "$1")" "$1"
REMOTE
  rsync -c --chmod=F644 -e "$(printf '%q ' "${SSH[@]}")" "$WORK/htpasswd" "$TARGET:$STATE/htpasswd"
  cat >> "$SITE/.htaccess" <<HTACCESS

# Added by deploy/deploy.sh for the test site. Plain http is only ever redirected (above),
# so the password is never asked for or sent without encryption.
<If "%{HTTPS} == 'on' && !(%{REQUEST_URI} =~ m#^/\.well-known/#)">
  AuthType Basic
  AuthName "Test site"
  AuthUserFile "$STATE/htpasswd"
  Require valid-user
</If>
Header always set X-Robots-Tag "noindex, nofollow"
HTACCESS
fi

if [[ $FIRST == yes ]]; then
  echo "First deploy: files it replaces are kept on the server."
  RSYNC+=(--backup "--backup-dir=$STATE/replaced-$(date -u +%Y%m%d-%H%M%S)")
fi

(cd "$SITE" && find . -type f | sed 's|^\./||' | LC_ALL=C sort) > "$WORK/files"

# index.html goes last, once everything it points to is there.
"${RSYNC[@]}" --exclude=/index.html "$SITE/" "$TARGET:$DEPLOY_PATH/"
"${RSYNC[@]}" "$SITE/index.html" "$TARGET:$DEPLOY_PATH/index.html"

# Remove what an earlier deploy uploaded and this build no longer has.
rsync -c -e "$(printf '%q ' "${SSH[@]}")" "$WORK/files" "$TARGET:$STATE/files.new"
remote "$DEPLOY_PATH" "$STATE" <<'REMOTE'
set -eu
cd "$1"
if [ -f "$2/files" ]; then
  LC_ALL=C comm -23 "$2/files" "$2/files.new" | while IFS= read -r f; do
    case "/$f/" in //*|*/../*) continue;; esac
    rm -f -- "$f"
    d=$(dirname -- "$f")
    while [ "$d" != . ] && rmdir -- "$d" 2>/dev/null; do d=$(dirname -- "$d"); done
  done
fi
mv "$2/files.new" "$2/files"
REMOTE
echo "Uploaded $(wc -l < "$WORK/files") files to $NAME."
