const KEY = "sanmael.memory.v1";
const LIMIT = 500;

function readStore() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(value) ? value.filter(x => x && typeof x.content === "string") : [];
  } catch {
    return [];
  }
}

export function getMessages() {
  return readStore();
}

export function addMessage(role, content) {
  if (!["user", "assistant", "system"].includes(role)) throw new TypeError("Papel inválido.");
  if (typeof content !== "string" || !content.trim()) throw new TypeError("Mensagem vazia.");
  const messages = readStore();
  messages.push({ role, content: content.trim(), createdAt: new Date().toISOString() });
  localStorage.setItem(KEY, JSON.stringify(messages.slice(-LIMIT)));
  return getMessages();
}

export function clearMessages() {
  localStorage.removeItem(KEY);
}

export function exportMemory() {
  return JSON.stringify({ format: "sanmael-memory", version: 1, messages: getMessages() }, null, 2);
}

export function importMemory(raw) {
  const data = typeof raw === "string" ? JSON.parse(raw) : raw;
  if (!data || data.format !== "sanmael-memory" || data.version !== 1 || !Array.isArray(data.messages)) {
    throw new TypeError("Arquivo de memória SANMAEL inválido ou incompatível.");
  }
  const clean = data.messages
    .filter(m => m && ["user", "assistant", "system"].includes(m.role) && typeof m.content === "string")
    .slice(-LIMIT)
    .map(m => ({ role: m.role, content: m.content.slice(0, 20000), createdAt: typeof m.createdAt === "string" ? m.createdAt : new Date().toISOString() }));
  localStorage.setItem(KEY, JSON.stringify(clean));
  return getMessages();
}
