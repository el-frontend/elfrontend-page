#!/usr/bin/env bash
set -euo pipefail

state_dir="$(mktemp -d)"
port=8796
config=cloudflare/ama/wrangler.jsonc
export AMA_WORKER_TOKEN=local-fixture
export AMA_WORKER_URL="http://127.0.0.1:$port"
cleanup() {
  if [[ -s "$state_dir/worker.pid" ]]; then
    kill -- "-$(cat "$state_dir/worker.pid")" 2>/dev/null || true
  fi
  rm -rf "$state_dir"
}
trap cleanup EXIT

wrangler() { npx --yes wrangler@4.170.0 "$@"; }
wrangler d1 migrations apply AMA_DB --local --config "$config" --persist-to "$state_dir/database"
wrangler d1 migrations apply AMA_DB --local --config "$config" --persist-to "$state_dir/database"
# Start the CLI in its own process group so cleanup also stops workerd.
setsid --fork bash -c 'echo "$$" > "$1"; shift; exec "$@"' bash "$state_dir/worker.pid" \
  npx --yes wrangler@4.170.0 dev --config "$config" --persist-to "$state_dir/database" \
  --port "$port" --var "AMA_WORKER_TOKEN:$AMA_WORKER_TOKEN" >"$state_dir/worker.log" 2>&1

for attempt in {1..30}; do
  if [[ "$(curl --silent --output /dev/null --write-out "%{http_code}" "$AMA_WORKER_URL/questions" || true)" == 401 ]]; then
    node cloudflare/ama/smoke.mjs --local
    exit
  fi
  sleep 1
done
cat "$state_dir/worker.log"
exit 1
