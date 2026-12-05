#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MODEL="$ROOT/models/Qwen3-0.6B-Q4_0.gguf"
SERVER="$HOME/llama.cpp/build/bin/llama-server"

if [ ! -x "$SERVER" ]; then
  echo "llama-server não encontrado. Siga SANMAEL/README.md para compilar llama.cpp."
  exit 1
fi
if [ ! -s "$MODEL" ]; then
  echo "Modelo não encontrado. Execute: bash $ROOT/scripts/download-model.sh"
  exit 1
fi

exec "$SERVER" \
  --model "$MODEL" \
  --host 127.0.0.1 \
  --port 8080 \
  --ctx-size 2048 \
  --threads 4 \
  --alias sanmael-qwen3-0.6b \
  --no-webui \
  --cors-origins http://127.0.0.1:8000,http://localhost:8000,https://sanmael.pages.dev
