#!/usr/bin/env bash
# Initial staging only: no live routes, no production names, no paid resources requested.
set -euo pipefail
: "${CLOUDFLARE_ACCOUNT_ID:?Configure the Cloudflare account ID in a protected environment}"
: "${CLOUDFLARE_API_TOKEN:?Configure the scoped Workers deployment token in a protected environment}"
cd "$(dirname "$0")/.."
configs=()
cleanup() { for file in "${configs[@]}"; do rm -f "$file"; done; }
trap cleanup EXIT
for game in journey battle; do
  dir="cloudflare/timepalette-${game}-api"
  cfg="$(mktemp "$dir/.staging-XXXXXX.toml")"
  configs+=("$cfg")
  sed -e 's/^workers_dev = false$/workers_dev = true/' -e 's/^workers_dev = true$/workers_dev = true/' "$dir/wrangler.toml" > "$cfg"
  npx --yes wrangler@4.172.1 deploy --config "$cfg" --name "timepalette-${game}-api-staging" --var "$(printf '%s' "$game" | tr '[:lower:]' '[:upper:]')_ENABLED:false"
done
printf '%s\n' 'Staging Workers uploaded in disabled mode. Configure allowed origins, creation security and run live tests before enabling. Production is unchanged.'
