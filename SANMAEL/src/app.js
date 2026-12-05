import { addMessage, getMessages, clearMessages, exportMemory, importMemory } from "./memory.js";
import { getSettings } from "./settings.js";

const $ = selector => document.querySelector(selector);
const messagesEl = $("#messages");
const form = $("#chatForm");
const promptEl = $("#prompt");
const engineStatus = $("#engineStatus");

function render() {
  messagesEl.replaceChildren();
  const messages = getMessages();
  if (!messages.length) {
    const empty = document.createElement("div");
    empty.className = "msg system";
    empty.textContent = "Conversa local vazia. O motor de linguagem ainda não está instalado.";
    messagesEl.append(empty);
    return;
  }
  for (const item of messages) {
    const node = document.createElement("div");
    node.className = "msg " + item.role;
    node.textContent = item.content;
    messagesEl.append(node);
  }
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function downloadBackup() {
  const blob = new Blob([exportMemory()], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "sanmael-memory-backup.json";
  link.click();
  URL.revokeObjectURL(url);
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const text = promptEl.value.trim();
  if (!text) return;
  const settings = getSettings();
  if (!settings.rememberConversation) {
    addMessage("system", "A memória de conversas está desativada nas configurações.");
  } else {
    addMessage("user", text);
  }
  addMessage("assistant", "Motor de linguagem não configurado. Sua mensagem foi salva localmente; nenhuma resposta artificial foi gerada. A próxima etapa é instalar e conectar um modelo aberto compatível.");
  promptEl.value = "";
  render();
});

$("#exportBtn").addEventListener("click", downloadBackup);
$("#importBtn").addEventListener("click", () => $("#importFile").click());
$("#importFile").addEventListener("change", async event => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    importMemory(await file.text());
    render();
  } catch (error) {
    alert(error.message || "Não foi possível importar a memória.");
  } finally {
    event.target.value = "";
  }
});
$("#clearBtn").addEventListener("click", () => {
  if (confirm("Apagar todo o histórico local do SANMAEL neste navegador?")) {
    clearMessages();
    render();
  }
});

render();
