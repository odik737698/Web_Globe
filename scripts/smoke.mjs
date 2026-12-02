// Pemeriksaan runtime sementara lewat Chrome DevTools Protocol.
const target = (await (await fetch("http://127.0.0.1:9222/json/list")).json()).find(
  (item) => item.type === "page",
);

const ws = new WebSocket(target.webSocketDebuggerUrl);
const pending = new Map();
const errors = [];
let nextId = 0;

ws.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
  }
  if (message.method === "Runtime.exceptionThrown") {
    errors.push(
      `EXCEPTION: ${message.params.exceptionDetails.text} ${
        message.params.exceptionDetails.exception?.description ?? ""
      }`,
    );
  }
  if (
    message.method === "Runtime.consoleAPICalled" &&
    ["error", "warning"].includes(message.params.type)
  ) {
    errors.push(
      `CONSOLE ${message.params.type}: ${message.params.args
        .map((arg) => arg.value ?? arg.description ?? "")
        .join(" ")}`,
    );
  }
  if (
    message.method === "Log.entryAdded" &&
    message.params.entry.level === "error"
  ) {
    errors.push(`LOG: ${message.params.entry.text}`);
  }
});

await new Promise((resolve) => ws.addEventListener("open", resolve, { once: true }));
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const id = ++nextId;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });

await send("Runtime.enable");
await send("Log.enable");
await send("Page.enable");
await send("Page.navigate", { url: "http://localhost:3000/explore?country=IDN" });
await new Promise((resolve) => setTimeout(resolve, 12000));

const evaluate = async (expression) => {
  const res = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  return res.result?.result?.value;
};

console.log(
  "STATE",
  await evaluate(`JSON.stringify({
    canvas: !!document.querySelector('canvas'),
    canvasSize: (() => { const c = document.querySelector('canvas'); return c ? [c.width, c.height] : null; })(),
    panelTitle: document.querySelector('[role="dialog"] h2')?.textContent ?? null,
    tabs: [...document.querySelectorAll('[role="tab"]')].map(t => t.textContent),
    buttons: [...document.querySelectorAll('button')].map(b => b.getAttribute('aria-label') || b.textContent.trim()).slice(0, 12),
    bodyTextStart: document.body.innerText.slice(0, 160)
  })`),
);

// Uji pencarian: fokus input lalu ketik.
await evaluate(
  `const input = document.querySelector('input[role="combobox"]'); input?.focus(); input?.setSelectionRange(0, 0);`,
);
await send("Input.insertText", { text: "Jepang" });
await new Promise((resolve) => setTimeout(resolve, 900));
console.log(
  "SEARCH",
  await evaluate(`JSON.stringify({
    open: document.querySelector('input[role="combobox"]')?.getAttribute('aria-expanded'),
    results: [...document.querySelectorAll('[role="option"]')].map(o => o.textContent.slice(0, 50))
  })`),
);

// Pilih hasil pertama dan cek URL + panel.
await evaluate(
  `document.querySelector('[role="option"] button')?.click()`,
);
await new Promise((resolve) => setTimeout(resolve, 1600));
console.log(
  "SELECTED",
  await evaluate(`JSON.stringify({
    url: location.search,
    panelTitle: document.querySelector('[role="dialog"] h2')?.textContent ?? null,
    closeButton: !!document.querySelector('[aria-label="Tutup detail negara"]')
  })`),
);

console.log("ERRORS", errors.length ? JSON.stringify(errors, null, 2) : "none");
ws.close();
