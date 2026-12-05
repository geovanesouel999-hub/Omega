import { getSettings } from "./settings.js";

const DEFAULT_BASE = "http://127.0.0.1:8080/v1";
const MODEL_ID = "sanmael-qwen3-0.6b";

function baseUrl() {
  const configured = getSettings().modelBaseUrl || DEFAULT_BASE;
  const url = new URL(configured);
  if (!["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)) {
    throw new Error("Por segurança, o SANMAEL só aceita o motor local neste estágio.");
  }
  return url.toString().replace(/\/$/, "");
}

export async function checkLocalModel() {
  const root = baseUrl().replace(/\/v1$/, "");
  const response = await fetch(root + "/health", { method: "GET", cache: "no-store" });
  if (!response.ok) throw new Error("Servidor local respondeu com erro: " + response.status);
  return true;
}

export async function generateReply(messages) {
  const response = await fetch(baseUrl() + "/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL_ID,
      messages: [
        {
          role: "system",
          content: "Você é SANMAEL, um assistente local que conversa em português brasileiro. Seja claro, útil e honesto. Não invente capacidades, fontes ou ações realizadas. Se não souber, diga isso. Não alegue ter acessado a internet ou arquivos sem ferramenta disponível."
        },
        ...messages.filter(message => ["user", "assistant"].includes(message.role)).slice(-12)
      ],
      temperature: 0.6,
      top_p: 0.9,
      max_tokens: 384,
      stream: false
    }),
    cache: "no-store"
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error("Falha no motor local (" + response.status + "). " + detail.slice(0, 240));
  }
  const data = await response.json();
  const answer = data?.choices?.[0]?.message?.content;
  if (typeof answer !== "string" || !answer.trim()) {
    throw new Error("O modelo local não retornou texto.");
  }
  return answer.trim();
}

export { MODEL_ID, DEFAULT_BASE };
