#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "==> Building admin (admin.lakta.com)"
cd "$ROOT/admin"
npm ci
npm run build

echo "==> Building storefront (lakta.com)"
cd "$ROOT/frontend"
npm ci
npm run build

echo "==> Done"
echo "    Admin:    $ROOT/admin/dist"
echo "    Frontend: $ROOT/frontend/dist"
echo "Deploy these folders to /var/www/lakta/ on your server."
