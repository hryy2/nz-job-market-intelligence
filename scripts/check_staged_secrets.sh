#!/usr/bin/env bash
# Scan the staged changes (added lines + file names) for secrets before a commit.
# Usage, from the repo root (Git Bash on Windows):  bash scripts/check_staged_secrets.sh
# Last line is one of:
#   CLEAN       exit 0  every rule ran, nothing found
#   NOT CLEAN   exit 1  something was found
#   INCOMPLETE  exit 2  part of the check could not run (no .env or a Tahatū key
#                       missing, nothing staged, not in a git repo), so no verdict
# Only CLEAN means go ahead. NOT CLEAN or INCOMPLETE: do not commit.
# Hits are reported as file + rule only; matched text is never printed, so a real
# key does not end up in a terminal or a chat log.

set -u
cd "$(git rev-parse --show-toplevel 2>/dev/null)" 2>/dev/null || { echo "not inside a git repository"; echo "INCOMPLETE"; exit 2; }

# 1. Real Tahatū credential values, per key: from .env and from the environment.
#    A key with no usable value means this rule did not run for it.
real=$(mktemp)
trap 'rm -f "$real"' EXIT
missing=()
for k in TAHATU_API_KEY TAHATU_CLIENT_ID; do
  vals=""
  if [ -f .env ]; then
    vals=$(grep -E "^[[:space:]]*(export[[:space:]]+)?${k}[[:space:]]*=" .env \
      | sed -E 's/^[^=]*=[[:space:]]*//; s/[[:space:]]+$//; s/^["'\'']//; s/["'\'']$//' | tr -d '\r')
  fi
  vals=$(printf '%s\n%s\n' "$vals" "${!k:-}" | grep -E '^.{8,}$')   # empty/very short values are unusable
  if [ -n "$vals" ]; then printf '%s\n' "$vals" >> "$real"; else missing+=("$k"); fi
done
sort -u "$real" -o "$real"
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
if [ -z "$files" ]; then echo "nothing staged, nothing was checked"; echo "INCOMPLETE"; exit 2; fi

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
if [ ${#missing[@]} -gt 0 ]; then
  [ -f .env ] && where="missing, empty or under 8 characters in both .env and the environment" || where="no .env, and not in the environment"
  echo "real-credential check did NOT run for: ${missing[*]} ($where)"
fi
if [ "$hits" -gt 0 ]; then
  [ ${#missing[@]} -gt 0 ] && echo "(and the check was incomplete, see above)"
  echo "NOT CLEAN ($hits hit(s))"; exit 1
fi
if [ ${#missing[@]} -gt 0 ]; then echo "INCOMPLETE"; exit 2; fi
echo "CLEAN"; exit 0
