const KEY = "sanmael.settings.v1";
const DEFAULTS = Object.freeze({
  autonomy: "manual",
  rememberConversation: true,
  allowNetworkTools: false,
  modelId: "sanmael-qwen3-0.6b",
  modelPath: "models/Qwen3-0.6B-Q4_0.gguf",
  modelBaseUrl: "http://127.0.0.1:8080/v1"
});

export function getSettings() {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { ...DEFAULTS, ...stored, allowNetworkTools: false };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(patch) {
  const current = getSettings();
  const next = { ...current };
  if (["manual", "confirm", "restricted"].includes(patch.autonomy)) next.autonomy = patch.autonomy;
  if (typeof patch.rememberConversation === "boolean") next.rememberConversation = patch.rememberConversation;
  if (typeof patch.modelId === "string") next.modelId = patch.modelId.slice(0, 120);
  if (typeof patch.modelPath === "string") next.modelPath = patch.modelPath.slice(0, 500);
  if (typeof patch.modelBaseUrl === "string") {
    const candidate = new URL(patch.modelBaseUrl);
    if (["127.0.0.1", "localhost", "[::1]"].includes(candidate.hostname)) {
      next.modelBaseUrl = candidate.origin + candidate.pathname.replace(/\/$/, "");
    }
  }
  // Ferramentas externas continuam desativadas; inferência só em loopback.
  next.allowNetworkTools = false;
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export const DEFAULT_SETTINGS = DEFAULTS;
