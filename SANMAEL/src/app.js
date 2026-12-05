import { addMessage, getMessages, clearMessages, exportMemory, importMemory } from "./memory.js";
import { getSettings, saveSettings } from "./settings.js";
import { checkLocalModel, generateReply } from "./llm.js";

const $ = selector => document.querySelector(selector);
const messagesEl = $("#messages");
const form = $("#chatForm");
const promptEl = $("#prompt");
const engineStatus = $("#engineStatus");
const sendButton = form.querySelector("button[type=submit]");
let sessionMessages = [];

function render(items = (getSettings().rememberConversation ? getMessages() : sessionMessages)) {
  messagesEl.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("div");
    empty.className = "msg system";
    empty.textContent = "Conversa local vazia. Envie uma mensagem para começar.";
    messagesEl.append(empty);
    return;
  }
  for (const item of items) {
    const node = document.createElement("div");
    node.className = "msg " + item.role;
    node.textContent = item.content;
    messagesEl.append(node);
  }
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function showStatus(ready, label) {
  engineStatus.textContent = label;
  engineStatus.classList.toggle("ready", ready);
  $("#statusDot")?.classList.toggle("ready", ready);
  $("#engineNotice").textContent = ready
    ? "Modelo Qwen3 0.6B conectado. As respostas são geradas no próprio aparelho."
    : "Modelo local desconectado. Inicie o llama-server no aparelho para conversar offline.";
}

async function refreshModelStatus() {
  try {
    await checkLocalModel();
    showStatus(true, "Qwen3 local conectado");
  } catch {
    showStatus(false, "Aguardando motor local");
  }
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

form.addEventListener("submit", async event => {
  event.preventDefault();
  const text = promptEl.value.trim();
  if (!text || sendButton.disabled) return;

  const settings = getSettings();
  const previous = settings.rememberConversation ? getMessages() : sessionMessages;
  const conversation = [...previous.filter(item => ["user", "assistant"].includes(item.role)), { role: "user", content: text }];
  if (settings.rememberConversation) addMessage("user", text);
  else sessionMessages.push({ role: "user", content: text, createdAt: new Date().toISOString() });

  promptEl.value = "";
  sendButton.disabled = true;
  sendButton.textContent = "Pensando…";
  render();

  try {
    const answer = await generateReply(conversation);
    if (settings.rememberConversation) addMessage("assistant", answer);
    else sessionMessages.push({ role: "assistant", content: answer, createdAt: new Date().toISOString() });
    showStatus(true, "Qwen3 local conectado");
  } catch (error) {
    const message = error?.message || "Falha ao consultar o modelo local.";
    if (settings.rememberConversation) addMessage("system", message);
    else sessionMessages.push({ role: "system", content: message, createdAt: new Date().toISOString() });
    showStatus(false, "Motor local indisponível");
  } finally {
    sendButton.disabled = false;
    sendButton.textContent = "Enviar";
    render();
    promptEl.focus();
  }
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
    sessionMessages = [];
    render();
  }
});

const memoryToggle = $("#memoryToggle");
const autonomySelect = $("#autonomySelect");
const initialSettings = getSettings();
memoryToggle.checked = initialSettings.rememberConversation;
autonomySelect.value = initialSettings.autonomy;
memoryToggle.addEventListener("change", () => {
  const enabled = memoryToggle.checked;
  saveSettings({ rememberConversation: enabled });
  if (!enabled) {
    sessionMessages = getMessages().slice();
    render(sessionMessages);
  } else {
    render(getMessages());
  }
});
autonomySelect.addEventListener("change", () => saveSettings({ autonomy: autonomySelect.value }));

promptEl.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

render();
refreshModelStatus();
