#!/usr/bin/env bash
# Scan the staged changes (added lines + file names) for secrets before a commit.
# Usage, from the repo root (Git Bash on Windows):  bash scripts/check_staged_secrets.sh
# Last line is CLEAN (exit 0) or NOT CLEAN (exit 1). On NOT CLEAN: do not commit.
# Hits are reported as file + rule only; matched text is never printed, so a real
# key does not end up in a terminal or a chat log.

set -u
cd "$(git rev-parse --show-toplevel)" || exit 2

# 1. Real Tahatū credential values: from .env, and from the environment if set there.
real=$(mktemp)
trap 'rm -f "$real"' EXIT
if [ -f .env ]; then
  grep -E '^[[:space:]]*(export[[:space:]]+)?(TAHATU_API_KEY|TAHATU_CLIENT_ID)[[:space:]]*=' .env \
    | sed -E 's/^[^=]*=[[:space:]]*//; s/[[:space:]]+$//; s/^["'\'']//; s/["'\'']$//' | tr -d '\r' >> "$real"
fi
printf '%s\n' "${TAHATU_API_KEY:-}" "${TAHATU_CLIENT_ID:-}" >> "$real"
grep -v -E '^.{0,7}$' "$real" | sort -u > "$real.n" && mv "$real.n" "$real"   # drop empty/very short values
nreal=$(wc -l < "$real" | tr -d ' ')

# 2. Known token prefixes and 3. generic "name = long value" assignments.
# Format: name|flags|regex. Prefixes are case-sensitive and must start a token;
# the generic assignments are case-insensitive.
B='(^|[^A-Za-z0-9_])'
rules=(
  "google-api-key||${B}AIza[0-9A-Za-z_-]{30,}"
  "google-oauth||${B}ya29\.[0-9A-Za-z_-]{20,}"
  "sk-key||${B}sk-[A-Za-z0-9_-]{20,}"
  "github-token||${B}ghp_[A-Za-z0-9]{30,}"
  "github-pat||${B}github_pat_[A-Za-z0-9_]{20,}"
  'api-key-assignment|-i|api[_-]?key["'\'']?[[:space:]]*[:=][[:space:]]*["'\'']?[A-Za-z0-9_./+=-]{16,}'
  'client-secret-assignment|-i|client[_-]?secret["'\'']?[[:space:]]*[:=][[:space:]]*["'\'']?[A-Za-z0-9_./+=-]{16,}'
)
# File names that should never be committed (.env.example is allowed).
badname='(^|/)\.env($|\.)|\.pem$|\.p12$|\.pfx$|(^|/)id_(rsa|ed25519)|credentials?\.json$'

hits=0
files=$(git diff --cached --name-only --diff-filter=ACMR)
if [ -z "$files" ]; then echo "nothing staged"; echo "NOT CLEAN"; exit 1; fi

while IFS= read -r f; do
  if printf '%s\n' "$f" | grep -q -E "$badname" && [ "$f" != ".env.example" ]; then
    echo "HIT  $f  [file-name]"; hits=$((hits+1))
  fi
  added=$(git diff --cached -U0 --no-color -- "$f" | grep '^+' | grep -v '^+++ ')
  scan=$(printf '%s\n%s\n' "$f" "$added")          # file name + added lines
  if [ "$nreal" -gt 0 ] && printf '%s\n' "$scan" | grep -q -F -f "$real"; then
    echo "HIT  $f  [real-tahatu-credential]"; hits=$((hits+1))
  fi
  for r in "${rules[@]}"; do
    name=${r%%|*}; rest=${r#*|}; flags=${rest%%|*}; pat=${rest#*|}
    if printf '%s\n' "$scan" | grep -q $flags -E -- "$pat"; then
      echo "HIT  $f  [$name]"; hits=$((hits+1))
    fi
  done
done <<< "$files"

echo "scanned $(printf '%s\n' "$files" | wc -l | tr -d ' ') staged file(s); real-credential values checked: $nreal"
if [ "$hits" -eq 0 ]; then echo "CLEAN"; exit 0; else echo "NOT CLEAN ($hits hit(s))"; exit 1; fi
