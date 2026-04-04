#!/usr/bin/env bash
# Creates github.com/<your-username>/bse-portfolio-app, adds origin, pushes.
# Requires: gh auth login (once) — https://cli.github.com/
set -euo pipefail

REPO_NAME="${1:-bse-portfolio-app}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v gh >/dev/null 2>&1; then
  echo "Install GitHub CLI first: https://cli.github.com/ (e.g. brew install gh)"
  exit 1
fi

if ! gh auth status >/dev/null 2>&1; then
  echo "Run: gh auth login"
  exit 1
fi

if git remote get-url origin >/dev/null 2>&1; then
  echo "Remote 'origin' already exists. Remove or rename it, then re-run."
  git remote -v
  exit 1
fi

# Without this, `git push` during `gh repo create --push` often fails with exit 128 (auth).
gh auth setup-git

echo "Creating GitHub repo: ${REPO_NAME} (public) under your account..."
gh repo create "${REPO_NAME}" \
  --source=. \
  --public \
  --remote=origin \
  --push \
  --description "BSE portfolio app (personal dev project)"

echo "Done. Repo: $(gh repo view --json url -q .url 2>/dev/null || echo "https://github.com/<you>/${REPO_NAME}")"
