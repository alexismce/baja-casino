#!/usr/bin/env bash
set -euo pipefail

APP_SERVICE="${APP_SERVICE:-heroic-laughter}"
DB_SERVICE="${DB_SERVICE:-Postgres}"
HEALTH_URL="${HEALTH_URL:-https://baja-casino.com/api/health}"
DB_REF="${DB_REF:-\${{${DB_SERVICE}.DATABASE_URL}}}"

need_cmd() { command -v "$1" >/dev/null 2>&1 || { echo "Missing required command: $1"; exit 1; }; }
need_cmd railway
need_cmd curl
need_cmd openssl

# Generate strong secrets only if not already passed in the environment
SESSION_SECRET="${SESSION_SECRET:-$(openssl rand -hex 32)}"
ADMIN_TOKEN="${ADMIN_TOKEN:-$(openssl rand -hex 32)}"

echo "==> Linking service-scoped variables on ${APP_SERVICE} (no Shared Variables)..."
railway variable set \
  --service "$APP_SERVICE" \
  "DATABASE_URL=${DB_REF}" \
  "SESSION_SECRET=${SESSION_SECRET}" \
  "ADMIN_TOKEN=${ADMIN_TOKEN}" \
  "ENABLE_DEMO_WALLET=false"

echo "==> Saving generated secrets locally (gitignored) for your records..."
mkdir -p .railway-local
cat > .railway-local/prod-secrets.env <<EOF
# Generated $(date -u +%Y-%m-%dT%H:%M:%SZ) - do NOT commit
SESSION_SECRET=${SESSION_SECRET}
ADMIN_TOKEN=${ADMIN_TOKEN}
EOF
chmod 600 .railway-local/prod-secrets.env

echo "==> Triggering redeploy on ${APP_SERVICE}..."
railway redeploy --service "$APP_SERVICE" --yes || railway up --service "$APP_SERVICE" --detach

echo "==> Waiting for ${HEALTH_URL} to return 200..."
for i in $(seq 1 30); do
  code=$(curl -s -o /tmp/health_body.json -w "%{http_code}" "$HEALTH_URL" || true)
  if [ "$code" = "200" ]; then
    echo "OK (200): $(cat /tmp/health_body.json)"
    break
  fi
  echo "Attempt $i/30: HTTP $code (retrying in 5s)..."
  sleep 5
done

echo "==> Checking authenticated admin diagnostics on /api/health..."
curl -fsS -H "X-Admin-Token: ${ADMIN_TOKEN}" "$HEALTH_URL" | head -c 1000
echo ""