#!/usr/bin/env bash
set -euo pipefail

cache_dir="${CAST_SENDER_CLI_CACHE_DIR:-${XDG_CONFIG_HOME:-${HOME}/.config}/cast-sender-agent}"
cache_file="${cache_dir}/cli-path"

health_probe() {
  candidate="${1:-}"
  [ -n "${candidate}" ] && [ -x "${candidate}" ] || return 1
  output="$("${candidate}" --version 2>/dev/null)" || return 1
  case "${output}" in
    *'"automation_schema_version"'*'"default_mode"'*'"app_hosted"'*) ;;
    *) return 1 ;;
  esac
  case "${output}" in
    *'"distribution_channel": "app_store_macos"'*) return 1 ;;
  esac
}

remember() {
  mkdir -p "${cache_dir}"
  printf '%s\n' "$1" > "${cache_file}"
  printf '%s\n' "$1"
}

try_candidate() {
  if health_probe "${1:-}"; then
    remember "$1"
    exit 0
  fi
}

try_candidate "${CAST_SENDER_CLI:-}"

# Installed website helpers take precedence over cached external/development CLIs.
try_candidate "/Applications/蜡笔投屏.app/Contents/MacOS/cast-sender-cli"
try_candidate "${HOME}/Applications/蜡笔投屏.app/Contents/MacOS/cast-sender-cli"

if [ -f "${cache_file}" ]; then
  try_candidate "$(sed -n '1p' "${cache_file}")"
fi

if command -v cast-sender-cli >/dev/null 2>&1; then
  try_candidate "$(command -v cast-sender-cli)"
fi

for candidate in \
  "/Applications/蜡笔投屏.app/Contents/MacOS/cast-sender-cli" \
  "${HOME}/Applications/蜡笔投屏.app/Contents/MacOS/cast-sender-cli" \
  "${HOME}/.cast-sender/bin/cast-sender-cli" \
  "${HOME}/.local/bin/cast-sender-cli" \
  "/usr/local/bin/cast-sender-cli"
do
  try_candidate "${candidate}"
done

echo "cast-sender-cli not found or failed health probe; install the direct Desktop/CLI release or set CAST_SENDER_CLI" >&2
exit 1
