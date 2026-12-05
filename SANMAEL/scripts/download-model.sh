#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MODEL_DIR="$ROOT/models"
MODEL_FILE="$MODEL_DIR/Qwen3-0.6B-Q4_0.gguf"
MODEL_URL="https://huggingface.co/ggml-org/Qwen3-0.6B-GGUF/resolve/main/Qwen3-0.6B-Q4_0.gguf"

mkdir -p "$MODEL_DIR"
if [ -s "$MODEL_FILE" ]; then
  echo "Modelo já existe: $MODEL_FILE"
  exit 0
fi

echo "Baixando Qwen3 0.6B Q4_0 (~429 MB) do repositório oficial ggml-org no Hugging Face."
echo "O download usa internet; depois a inferência funciona localmente e offline."
command -v curl >/dev/null || { echo "Instale curl primeiro: pkg install curl"; exit 1; }
curl -fL --retry 3 --retry-delay 2 "$MODEL_URL?download=true" -o "$MODEL_FILE"
if [ ! -s "$MODEL_FILE" ]; then
  echo "Download incompleto."
  rm -f "$MODEL_FILE"
  exit 1
fi
echo "Modelo salvo em: $MODEL_FILE"
