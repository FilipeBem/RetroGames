#!/usr/bin/env bash
# Roda toda vez que o Codespace liga: sobe a API em segundo plano na porta 5080.
cd "$(dirname "$0")/.."
pkill -f "RetroGames.WebApi" 2>/dev/null || true
nohup dotnet run --project RetroGames.WebApi --no-launch-profile --urls http://0.0.0.0:5080 \
  > /tmp/retrogames-api.log 2>&1 &
echo "API iniciando... acompanhe com: tail -f /tmp/retrogames-api.log"
