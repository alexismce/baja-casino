#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="/workspaces/baja-casino"
cd "$REPO_ROOT"

echo "==> Checking branch and status"
git rev-parse --abbrev-ref HEAD
git status --short

echo "==> Ensuring temp artifacts are removed"
rm -f test-idempotency.mjs

echo "==> Running idempotency tests"
node --test tests/game-idempotency.test.js

echo "==> Running full test suite"
npm test

echo "==> Staging game-idempotency files"
git add src/application/game-idempotency.js tests/game-idempotency.test.js

echo "==> Diff summary"
git diff --cached --stat

if [[ "${1:-}" == "--commit" ]]; then
  MSG="${2:-feat: add deterministic game idempotency normalization and tests}"
  git commit -m "$MSG"
  echo "Committed: $MSG"
fi

if [[ "${1:-}" == "--push" || "${2:-}" == "--push" ]]; then
  git push origin main
  echo "Pushed to origin/main"
fi