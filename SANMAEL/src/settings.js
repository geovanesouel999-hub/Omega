const KEY = "sanmael.settings.v1";
const DEFAULTS = Object.freeze({
  autonomy: "manual",
  rememberConversation: true,
  allowNetworkTools: false,
  modelId: "",
  modelPath: ""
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
  // Rede permanece desativada até existir um módulo de ferramentas com permissões explícitas.
  next.allowNetworkTools = false;
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export const DEFAULT_SETTINGS = DEFAULTS;
