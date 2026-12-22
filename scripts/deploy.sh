#!/usr/bin/env bash
# Deploy a branch, tag or commit of the storefront on the server: pull, rebuild, restart, check.
#
#   ./scripts/deploy.sh               # the current branch, latest commit
#   ./scripts/deploy.sh main          # a branch
#   ./scripts/deploy.sh v1.2.0        # a tag or commit (rollback: pass the previous one)
set -euo pipefail
cd "$(dirname "$0")/.."

REF="${1:-$(git rev-parse --abbrev-ref HEAD)}"
PREVIOUS="$(git rev-parse --short HEAD)"

echo "→ Fetching ${REF}"
git fetch --tags origin
if git show-ref --verify --quiet "refs/remotes/origin/${REF}"; then
  git checkout "${REF}"
  git pull --ff-only origin "${REF}"
else
  git checkout --detach "${REF}"
fi
CURRENT="$(git rev-parse --short HEAD)"
echo "→ ${PREVIOUS} → ${CURRENT}"

PORT="$(grep -E '^WEB_PORT=' .env | cut -d= -f2 || true)"
PORT="${PORT:-3300}"
API_PORT="$(grep -E '^API_PORT=' .env | cut -d= -f2 || true)"
API_PORT="${API_PORT:-4300}"
if ! curl -fsS "http://127.0.0.1:${API_PORT}/health" >/dev/null 2>&1; then
  echo "✘ The API is not answering on 127.0.0.1:${API_PORT}; deploy the backend first."
  exit 1
fi

echo "→ Building (pages are pre-rendered from the live API) and restarting"
docker compose build
docker compose up -d

echo "→ Waiting for the storefront on 127.0.0.1:${PORT}"
for _ in $(seq 1 45); do
  if curl -fsS "http://127.0.0.1:${PORT}/robots.txt" >/dev/null 2>&1 &&
    curl -fsS "http://127.0.0.1:${PORT}/" >/dev/null 2>&1; then
    echo "✔ Up at ${CURRENT}. To roll back: ./scripts/deploy.sh ${PREVIOUS}"
    docker image prune -f >/dev/null
    exit 0
  fi
  sleep 2
done

echo "✘ The storefront did not come up. Recent logs:"
docker compose logs --tail 80 web
echo "Roll back with: ./scripts/deploy.sh ${PREVIOUS}"
exit 1
