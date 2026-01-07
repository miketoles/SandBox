#!/usr/bin/env bash
set -euo pipefail

green() { printf "\033[0;32m%s\033[0m\n" "$*"; }
red()   { printf "\033[0;31m%s\033[0m\n" "$*"; }

if ! command -v brew >/dev/null 2>&1; then
  green "Homebrew not found. Installing..."
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  if [[ -d /opt/homebrew/bin ]]; then
    eval "$(/opt/homebrew/bin/brew shellenv)"
  elif [[ -d /usr/local/bin ]]; then
    eval "$(/usr/local/bin/brew shellenv)"
  fi
else
  green "Homebrew found: $(brew --version | head -n1)"
  brew update
fi

if brew list --formula codex-cli >/dev/null 2>&1; then
  green "codex-cli already installed. Upgrading..."
  brew upgrade codex-cli || true
else
  green "Installing codex-cli..."
  if ! brew install codex-cli; then
    green "Falling back to tap furaiev/codex..."
    brew tap furaiev/codex
    brew install codex-cli
  fi
fi

green "Verifying codex..."
codex --version || { red "codex not on PATH; open a new shell or ensure brew shellenv is sourced."; exit 1; }

green "Codex CLI installation complete."
