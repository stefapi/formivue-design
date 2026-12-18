#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# launch-demos.sh — démarre les démos formivue (fork v3)
#
# Usage :
#   ./scripts/launch-demos.sh              # playground Vite (défaut)
#   ./scripts/launch-demos.sh playground   # idem, explicite
#   ./scripts/launch-demos.sh docs         # site vitepress (@formivue/vue)
#   ./scripts/launch-demos.sh all          # les deux (ports distincts)
#
# Options d'environnement :
#   FORMIVUE_DEMO_PORT   port du playground (défaut 5174)
#   FORMIVUE_DOCS_PORT   port vitepress    (défaut 5175)
#   FORMIVUE_NO_BUILD=1  sauter le build des packages (déjà buildés)
# -----------------------------------------------------------------------------
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET="${1:-playground}"
PORT_DEMO="${FORMIVUE_DEMO_PORT:-5174}"
PORT_DOCS="${FORMIVUE_DOCS_PORT:-5175}"

cd "$ROOT"

log() { printf '\033[1;36m[démos]\033[0m %s\n' "$*"; }

build_if_needed() {
  if [ "${FORMIVUE_NO_BUILD:-0}" != "1" ]; then
    log "construction des dépendances de la démo…"
    pnpm --filter '@formivue/example-vite-usage^...' build
  fi
}

case "$TARGET" in
  playground | vite)
    build_if_needed
    log "playground Vite → http://127.0.0.1:$PORT_DEMO"
    log "  (Vue 3.5, TS strict, Tailwind 4, reka-ui — examples/vite-usage)"
    cd examples/vite-usage
    exec ./node_modules/.bin/vite --port "$PORT_DEMO" --host 127.0.0.1
    ;;

  docs | site)
    log "site vitepress → http://127.0.0.1:$PORT_DOCS"
    log "  (guide EN/FR + démos intégrées — manager/vue/docs)"
    cd manager/vue
    exec ./node_modules/.bin/vitepress dev docs --port "$PORT_DOCS" --host 127.0.0.1
    ;;

  all | both)
    build_if_needed
    log "les deux démos démarrent : playground :$PORT_DEMO, docs :$PORT_DOCS"
    log "Ctrl+C arrête tout"
    (cd examples/vite-usage && exec ./node_modules/.bin/vite --port "$PORT_DEMO" --host 127.0.0.1) &
    demo_pid=$!
    (cd manager/vue && exec ./node_modules/.bin/vitepress dev docs --port "$PORT_DOCS" --host 127.0.0.1) &
    docs_pid=$!
    trap 'kill "$demo_pid" "$docs_pid" 2>/dev/null || true' EXIT
    trap 'exit 130' INT TERM
    wait -n "$demo_pid" "$docs_pid"
    ;;

  *)
    cat <<'EOF'
Usage: ./scripts/launch-demos.sh [cible]

Cibles :
  playground  Playground Vite (examples/vite-usage) — défaut
  docs        Site vitepress (manager/vue/docs)
  all         Les deux

Environnement :
  FORMIVUE_DEMO_PORT   port du playground (défaut 5174)
  FORMIVUE_DOCS_PORT   port vitepress    (défaut 5175)
  FORMIVUE_NO_BUILD=1  sauter le build des packages
EOF
    exit 1
    ;;
esac
