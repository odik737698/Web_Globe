// Uji dialog daftar negara dan navigasi tetangga.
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
    errors.push(message.params.exceptionDetails.text);
  }
  if (
    message.method === "Runtime.consoleAPICalled" &&
    message.params.type === "error"
  ) {
    errors.push(
      message.params.args.map((arg) => arg.value ?? arg.description ?? "").join(" "),
    );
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
const evaluate = async (expression) => {
  const res = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  return res.result?.result?.value;
};

await send("Page.navigate", { url: "http://localhost:3000/explore" });
await new Promise((resolve) => setTimeout(resolve, 9000));

// Buka dialog daftar negara.
await evaluate(
  `[...document.querySelectorAll('button')].find(b => b.textContent.includes('Daftar negara'))?.click()`,
);
await new Promise((resolve) => setTimeout(resolve, 900));
console.log(
  "MODAL",
  await evaluate(`JSON.stringify({
    dialog: !!document.querySelector('[role="dialog"][aria-modal="true"]'),
    cards: [...document.querySelectorAll('[role="dialog"] button[aria-label^="Pilih"]')].slice(0,3).map(b => b.getAttribute('aria-label')),
    bodyOverflow: document.body.style.overflow
  })`),
);

// Klik kartu pertama.
await evaluate(
  `document.querySelector('[role="dialog"] button[aria-label^="Pilih"]')?.click()`,
);
await new Promise((resolve) => setTimeout(resolve, 1300));
console.log(
  "AFTER CARD",
  await evaluate(`JSON.stringify({
    url: location.search,
    modalClosed: !document.querySelector('[role="dialog"][aria-modal="true"]'),
    panelTitle: document.querySelector('aside[role="dialog"] h2')?.textContent,
    bodyOverflow: document.body.style.overflow
  })`),
);

// Buka tab Tetangga.
const panelTitle = await evaluate(
  `document.querySelector('aside[role="dialog"] h2')?.textContent`,
);
await evaluate(
  `[...document.querySelectorAll('aside[role="dialog"] [role="tab"]')].find(t => t.textContent === 'Tetangga')?.click()`,
);
await new Promise((resolve) => setTimeout(resolve, 600));
console.log(
  "NEIGHBORS",
  panelTitle,
  await evaluate(`JSON.stringify({
    text: document.querySelector('aside[role="dialog"] [role="tabpanel"]')?.innerText.slice(0, 160),
    neighborButtons: [...document.querySelectorAll('aside[role="dialog"] [role="tabpanel"] button')].slice(0,5).map(b => b.textContent)
  })`),
);

// Tekan Escape untuk menutup panel.
await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
await new Promise((resolve) => setTimeout(resolve, 700));
console.log(
  "ESCAPE",
  await evaluate(`JSON.stringify({ url: location.search, panel: !!document.querySelector('aside[role="dialog"]') })`),
);

console.log("ERRORS", errors.length ? errors : "none");
ws.close();
