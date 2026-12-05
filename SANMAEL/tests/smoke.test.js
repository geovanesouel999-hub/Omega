import test from "node:test";
import assert from "node:assert/strict";

const store = new Map();
globalThis.localStorage = {
  getItem: key => store.has(key) ? store.get(key) : null,
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: key => store.delete(key)
};

const memory = await import("../src/memory.js");

test("persiste mensagens e exporta backup", () => {
  memory.clearMessages();
  memory.addMessage("user", "Olá SANMAEL");
  assert.equal(memory.getMessages().length, 1);
  const backup = memory.exportMemory();
  assert.match(backup, /sanmael-memory/);
});

test("importa backup válido e rejeita formato desconhecido", () => {
  memory.importMemory({ format: "sanmael-memory", version: 1, messages: [{ role: "assistant", content: "Teste" }] });
  assert.equal(memory.getMessages()[0].content, "Teste");
  assert.throws(() => memory.importMemory({ format: "outro", version: 1, messages: [] }));
});

test("limpa o histórico", () => {
  memory.clearMessages();
  assert.equal(memory.getMessages().length, 0);
});
