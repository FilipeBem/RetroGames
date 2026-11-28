#!/usr/bin/env bash
# Roda uma vez, quando o Codespace é criado: cria o .env (que o Git ignora) e restaura os pacotes.
set -e
cd "$(dirname "$0")/.."

cat > .env <<'ENV'
ConnectionStrings__Default="server=db;port=3306;database=retrogames;user=root;password=retrogames"
AdminInicial__Email="admin@retrogames.com"
AdminInicial__Senha="Admin@12345"
ENV

dotnet restore RetroGames.sln
