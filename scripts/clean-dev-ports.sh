#!/usr/bin/env bash
set -euo pipefail

mode="${1:-all}"

if ! command -v fuser >/dev/null 2>&1; then
  echo "fuser is required to clear development ports (install the psmisc package)." >&2
  exit 1
fi

clear_ports() {
  local service="$1"
  shift
  local ports=("$@")
  local occupied=()

  for port in "${ports[@]}"; do
    if fuser -n tcp "$port" >/dev/null 2>&1; then
      occupied+=("$port/tcp")
    fi
  done

  if ((${#occupied[@]})); then
    echo "Stopping existing $service process(es) on ${occupied[*]}..."
    fuser -k -TERM "${occupied[@]}" >/dev/null 2>&1 || true

    for ((attempt = 0; attempt < 50; attempt++)); do
      local still_occupied=()
      for port in "${ports[@]}"; do
        if fuser -n tcp "$port" >/dev/null 2>&1; then
          still_occupied+=("$port/tcp")
        fi
      done
      ((${#still_occupied[@]} == 0)) && return
      sleep 0.1
    done

    echo "Force-stopping remaining $service process(es) on ${still_occupied[*]}..."
    fuser -k -KILL "${still_occupied[@]}" >/dev/null 2>&1 || true
  fi
}

case "$mode" in
  backend) clear_ports backend 5000 ;;
  frontend) clear_ports frontend 5173 5174 5175 5176 5177 5178 5179 ;;
  all)
    clear_ports backend 5000
    clear_ports frontend 5173 5174 5175 5176 5177 5178 5179
    ;;
  *) echo "Usage: $0 [all|backend|frontend]" >&2; exit 2 ;;
esac
