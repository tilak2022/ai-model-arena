import "./style.css";
import { BATTLES, MODELS, estimateTokens } from "./battles.js";
import { streamOpenRouter } from "./openrouter.js";
import { downloadShareCard } from "./share-card.js";

const KEY_STORAGE = "tlxkvoid-arena-openrouter-key";
const MODEL_STORAGE = "tlxkvoid-arena-model-ids";
const BOARD_STORAGE = "tlxkvoid-arena-leaderboard-v1";
const BLIND_LABELS = ["Model A", "Model B", "Model C", "Model D"];

const els = {
  modeDemo: document.getElementById("mode-demo"),
  modeLive: document.getElementById("mode-live"),
  blindToggle: document.getElementById("blind-toggle"),
  openLive: document.getElementById("open-live-settings"),
  battleRow: document.getElementById("battle-row"),
  prompt: document.getElementById("prompt-input"),
  modelToggles: document.getElementById("model-toggles"),
  runBtn: document.getElementById("run-btn"),
  stopBtn: document.getElementById("stop-btn"),
  status: document.getElementById("status-line"),
  arena: document.getElementById("arena"),
  afterRace: document.getElementById("after-race"),
  winnerBanner: document.getElementById("winner-banner"),
  pngBtn: document.getElementById("png-btn"),
  shareBtn: document.getElementById("share-btn"),
  boardGrid: document.getElementById("board-grid"),
  resetBoard: document.getElementById("reset-board"),
  drawer: document.getElementById("live-drawer"),
  backdrop: document.getElementById("drawer-backdrop"),
  closeDrawer: document.getElementById("close-drawer"),
  apiKey: document.getElementById("api-key"),
  saveKey: document.getElementById("save-key"),
  clearKey: document.getElementById("clear-key"),
  keyState: document.getElementById("key-state"),
  modelFields: document.getElementById("model-fields"),
  resetModels: document.getElementById("reset-models"),
};

const state = {
  mode: "demo",
  battleId: BATTLES[0].id,
  enabled: Object.fromEntries(MODELS.map((model) => [model.id, true])),
  running: false,
  abort: null,
  runId: 0,
  cards: {},
  order: MODELS.map((model) => model.id),
  revealed: true,
  voted: false,
  winnerId: null,
  lastResult: null,
  blindMap: {},
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function defaultModelIds() {
  return Object.fromEntries(MODELS.map((model) => [model.id, model.defaultModelId]));
}

function getModelIds() {
  return { ...defaultModelIds(), ...loadJson(MODEL_STORAGE, {}) };
}

function getKey() {
  return localStorage.getItem(KEY_STORAGE) || "";
}

function emptyBoard() {
  return Object.fromEntries(
    MODELS.map((model) => [model.id, { wins: 0, speedTotal: 0, races: 0 }]),
  );
}

function getBoard() {
  return { ...emptyBoard(), ...loadJson(BOARD_STORAGE, {}) };
}

function saveBoard(board) {
  localStorage.setItem(BOARD_STORAGE, JSON.stringify(board));
}

function formatMs(ms) {
  if (!Number.isFinite(ms)) return "—";
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

function formatTps(value) {
  if (!Number.isFinite(value) || value <= 0) return "—";
  return value.toFixed(1);
}

function currentBattle() {
  return BATTLES.find((battle) => battle.id === state.battleId) || BATTLES[0];
}

function enabledModels() {
  return MODELS.filter((model) => state.enabled[model.id]);
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function displayName(modelId) {
  if (els.blindToggle.checked && !state.revealed) {
    return state.blindMap[modelId] || "Model";
  }
  return MODELS.find((model) => model.id === modelId)?.name || modelId;
}

function accentFor(modelId) {
  if (els.blindToggle.checked && !state.revealed) return "#d7deee";
  return MODELS.find((model) => model.id === modelId)?.accent || "#7cf0ff";
}

function setStatus(text) {
  els.status.textContent = text;
}

function renderBattles() {
  els.battleRow.innerHTML = "";
  BATTLES.forEach((battle) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `chip${battle.id === state.battleId ? " active" : ""}`;
    button.textContent = battle.title;
    button.addEventListener("click", () => {
      state.battleId = battle.id;
      els.prompt.value = battle.prompt;
      renderBattles();
      if (state.mode === "demo") runRace();
    });
    els.battleRow.appendChild(button);
  });
  els.battleRow.hidden = state.mode !== "demo";
}

function renderModelToggles() {
  els.modelToggles.innerHTML = "";
  MODELS.forEach((model) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `model-pill ${state.enabled[model.id] ? "on" : "off"}`;
    button.style.borderColor = state.enabled[model.id] ? model.accent : "";
    button.textContent = model.name;
    button.addEventListener("click", () => {
      const next = !state.enabled[model.id];
      const enabledCount = enabledModels().length;
      if (!next && enabledCount === 1) return;
      state.enabled[model.id] = next;
      renderModelToggles();
    });
    els.modelToggles.appendChild(button);
  });
}

function renderBoard() {
  const board = getBoard();
  els.boardGrid.innerHTML = "";
  MODELS.forEach((model) => {
    const row = board[model.id] || { wins: 0, speedTotal: 0, races: 0 };
    const avg = row.races ? row.speedTotal / row.races : 0;
    const card = document.createElement("article");
    card.className = "board-card";
    card.style.borderColor = model.accent;
    card.innerHTML = `<strong style="color:${model.accent}">${model.name}</strong>
      <div class="telemetry">${row.wins} wins</div>
      <div class="telemetry">${avg ? `${avg.toFixed(1)} tok/s avg` : "No speed yet"}</div>`;
    els.boardGrid.appendChild(card);
  });
}

function renderModelFields() {
  const ids = getModelIds();
  els.modelFields.innerHTML = "";
  MODELS.forEach((model) => {
    const wrap = document.createElement("label");
    wrap.className = "prompt-label";
    wrap.textContent = `${model.name} model ID`;
    const input = document.createElement("input");
    input.type = "text";
    input.value = ids[model.id];
    input.dataset.model = model.id;
    input.spellcheck = false;
    wrap.appendChild(input);
    els.modelFields.appendChild(wrap);
  });
}

function persistModelFields() {
  const next = defaultModelIds();
  els.modelFields.querySelectorAll("input").forEach((input) => {
    const value = input.value.trim();
    if (value) next[input.dataset.model] = value;
  });
  localStorage.setItem(MODEL_STORAGE, JSON.stringify(next));
}

function updateKeyState() {
  const key = getKey();
  els.keyState.textContent = key ? "Key saved in this browser." : "No key saved.";
  els.apiKey.value = key ? "••••••••••••••••" : "";
}

function openDrawer() {
  renderModelFields();
  updateKeyState();
  els.drawer.hidden = false;
  els.backdrop.hidden = false;
  els.apiKey.focus();
}

function closeDrawer() {
  persistModelFields();
  els.drawer.hidden = true;
  els.backdrop.hidden = true;
}

function setMode(mode) {
  state.mode = mode;
  const live = mode === "live";
  els.modeDemo.classList.toggle("active", !live);
  els.modeLive.classList.toggle("active", live);
  els.modeDemo.setAttribute("aria-selected", String(!live));
  els.modeLive.setAttribute("aria-selected", String(live));
  els.prompt.readOnly = !live;
  if (!live) els.prompt.value = currentBattle().prompt;
  renderBattles();
  setStatus(live ? "Live Mode · your key, real OpenRouter streams." : "Demo Benchmark · simulated replay, zero API key.");
  if (live && !getKey()) openDrawer();
}

function createCard(modelId) {
  const model = MODELS.find((item) => item.id === modelId);
  const card = document.createElement("article");
  card.className = "card";
  card.dataset.model = modelId;
  card.style.color = accentFor(modelId);
  card.innerHTML = `
    <div class="card-head">
      <div>
        <div class="card-name"></div>
        <div class="card-sub"></div>
      </div>
      <div class="badge"></div>
    </div>
    <div class="card-body"></div>
    <div class="metrics">
      <div class="metric"><span>TTFT</span><strong data-metric="ttft">—</strong></div>
      <div class="metric"><span>LATENCY</span><strong data-metric="latency">—</strong></div>
      <div class="metric"><span>TOK/S</span><strong data-metric="tps">—</strong></div>
      <div class="metric"><span>TOKENS</span><strong data-metric="tokens">0</strong></div>
    </div>
    <button class="vote-btn" type="button" hidden>Vote winner</button>
  `;
  const nameEl = card.querySelector(".card-name");
  const subEl = card.querySelector(".card-sub");
  const badgeEl = card.querySelector(".badge");
  nameEl.textContent = displayName(modelId);
  subEl.textContent =
    els.blindToggle.checked && !state.revealed
      ? "Identity hidden"
      : state.mode === "demo"
        ? model.demoLabel
        : getModelIds()[modelId];
  badgeEl.textContent = state.mode === "demo" ? "Demo Benchmark" : "Live";
  card.querySelector(".vote-btn").addEventListener("click", () => voteFor(modelId));
  return card;
}

function paintCard(modelId) {
  const card = state.cards[modelId];
  if (!card) return;
  const model = MODELS.find((item) => item.id === modelId);
  card.style.color = accentFor(modelId);
  card.querySelector(".card-name").textContent = displayName(modelId);
  card.querySelector(".card-sub").textContent =
    els.blindToggle.checked && !state.revealed
      ? "Identity hidden"
      : state.mode === "demo"
        ? model.demoLabel
        : getModelIds()[modelId];
}

function updateMetrics(modelId, metrics) {
  const card = state.cards[modelId];
  if (!card) return;
  card.querySelector('[data-metric="ttft"]').textContent = formatMs(metrics.ttftMs);
  card.querySelector('[data-metric="latency"]').textContent = formatMs(metrics.latencyMs);
  card.querySelector('[data-metric="tps"]').textContent = formatTps(metrics.tps);
  card.querySelector('[data-metric="tokens"]').textContent = String(metrics.tokens ?? 0);
}

function setCardText(modelId, text, streaming) {
  const body = state.cards[modelId]?.querySelector(".card-body");
  if (!body) return;
  body.textContent = text;
  body.classList.toggle("streaming", Boolean(streaming));
}

function setCardError(modelId, message) {
  const card = state.cards[modelId];
  if (!card) return;
  card.classList.add("error");
  setCardText(modelId, message, false);
}

function resetRaceUi() {
  els.afterRace.hidden = true;
  els.arena.innerHTML = "";
  state.cards = {};
  state.voted = false;
  state.winnerId = null;
  state.lastResult = null;
  const enabled = enabledModels();
  state.order = els.blindToggle.checked ? shuffle(enabled.map((model) => model.id)) : enabled.map((model) => model.id);
  state.revealed = !els.blindToggle.checked;
  state.blindMap = {};
  state.order.forEach((modelId, index) => {
    state.blindMap[modelId] = BLIND_LABELS[index] || `Model ${index + 1}`;
  });
  state.order.forEach((modelId) => {
    const card = createCard(modelId);
    state.cards[modelId] = card;
    els.arena.appendChild(card);
  });
}

function fastestRow(rows) {
  return rows
    .filter((row) => Number.isFinite(row.ttftMs))
    .sort((a, b) => a.ttftMs - b.ttftMs)[0];
}

function buildSharePayload() {
  const result = state.lastResult;
  if (!result) return null;
  const rows = state.order.map((modelId) => {
    const row = result.models[modelId];
    const model = MODELS.find((item) => item.id === modelId);
    const hidden = els.blindToggle.checked && !state.revealed;
    return {
      name: hidden ? state.blindMap[modelId] : model.name,
      subtitle: hidden ? "Hidden until vote" : result.mode === "demo" ? model.demoLabel : row.modelId,
      accent: hidden ? "#d7deee" : model.accent,
      ttft: formatMs(row.ttftMs),
      latency: formatMs(row.latencyMs),
      tps: formatTps(row.tps),
      tokens: String(row.tokens ?? 0),
      winner: state.winnerId === modelId,
    };
  });
  const winnerName = state.winnerId
    ? els.blindToggle.checked && !state.revealed
      ? state.blindMap[state.winnerId]
      : MODELS.find((model) => model.id === state.winnerId)?.name
    : "";
  return {
    prompt: result.prompt,
    modeLabel: result.mode === "demo" ? "DEMO BENCHMARK" : "LIVE RUN",
    rows,
    winnerName,
  };
}

function buildShareUrl() {
  const result = state.lastResult;
  if (!result) return "";
  const fastest = fastestRow(Object.values(result.models));
  const winner = state.winnerId
    ? MODELS.find((model) => model.id === state.winnerId)?.name
    : "undecided";
  const prompt = result.prompt.length > 140 ? `${result.prompt.slice(0, 137)}...` : result.prompt;
  const text = [
    `AI Model Arena: ${prompt}`,
    `Winner: ${winner}`,
    fastest
      ? `Fastest TTFT: ${fastest.name} ${formatMs(fastest.ttftMs)} · ${formatMs(fastest.latencyMs)} total`
      : "Fastest TTFT: n/a",
    "via @TlxkVoid",
  ].join("\n");
  const url = new URL("https://x.com/intent/tweet");
  url.searchParams.set("text", text);
  const pageUrl =
    (typeof window !== "undefined" && window.location?.href) ||
    "https://tilak2022.github.io/ai-model-arena/";
  url.searchParams.set("url", pageUrl);
  return url.toString();
}

function finishRace() {
  state.running = false;
  els.runBtn.disabled = false;
  els.stopBtn.disabled = true;
  const result = state.lastResult;
  if (!result) return;

  const board = getBoard();
  Object.values(result.models).forEach((row) => {
    if (!row.error && Number.isFinite(row.tps) && row.tps > 0) {
      board[row.id].speedTotal += row.tps;
      board[row.id].races += 1;
    }
  });
  saveBoard(board);
  renderBoard();

  const canVote = els.blindToggle.checked && !state.voted;
  Object.keys(state.cards).forEach((modelId) => {
    const vote = state.cards[modelId].querySelector(".vote-btn");
    vote.hidden = !canVote;
  });

  els.afterRace.hidden = false;
  if (els.blindToggle.checked && !state.revealed) {
    els.winnerBanner.textContent = "Blind Mode · vote for a winner to reveal the models.";
    setStatus("Race complete. Vote to reveal identities.");
  } else {
    const fastest = fastestRow(Object.values(result.models));
    if (fastest && !state.winnerId) {
      state.winnerId = fastest.id;
      state.cards[fastest.id]?.classList.add("winner");
    }
    els.winnerBanner.textContent = fastest
      ? `Fastest first token: ${fastest.name} · ${formatMs(fastest.ttftMs)}`
      : "Race complete.";
    setStatus(result.mode === "demo" ? "Demo Benchmark complete." : "Live race complete.");
  }
}

function voteFor(modelId) {
  if (state.voted || state.running) return;
  state.voted = true;
  state.winnerId = modelId;
  state.revealed = true;
  const board = getBoard();
  board[modelId].wins += 1;
  saveBoard(board);
  renderBoard();
  Object.keys(state.cards).forEach((id) => {
    paintCard(id);
    state.cards[id].querySelector(".vote-btn").hidden = true;
    state.cards[id].classList.toggle("winner", id === modelId);
  });
  const name = MODELS.find((model) => model.id === modelId)?.name;
  els.winnerBanner.textContent = `Winner · ${name}. Identities revealed.`;
  setStatus(`You voted ${name}. Leaderboard updated.`);
}

async function runDemoModel(modelId, battle, runId, startedAt) {
  const spec = battle.runs[modelId];
  const tokens = estimateTokens(spec.text);
  const cardState = {
    id: modelId,
    name: MODELS.find((model) => model.id === modelId).name,
    ttftMs: null,
    latencyMs: 0,
    tps: 0,
    tokens: 0,
    text: "",
    error: null,
  };

  const tick = () => {
    if (state.runId !== runId) return;
    const elapsed = performance.now() - startedAt;
    cardState.latencyMs = elapsed;
    if (cardState.ttftMs) {
      const gen = Math.max(0.001, (elapsed - cardState.ttftMs) / 1000);
      cardState.tps = cardState.tokens / gen;
    }
    updateMetrics(modelId, cardState);
  };
  const timer = setInterval(tick, 50);

  await wait(spec.ttftMs, runId);
  if (state.runId !== runId) {
    clearInterval(timer);
    return cardState;
  }
  cardState.ttftMs = performance.now() - startedAt;
  let visible = "";
  const targetMs = Math.max(900, (tokens / spec.tokensPerSec) * 1000);
  const chunks = Math.max(18, Math.round(targetMs / 36));
  const chunkSize = Math.max(1, Math.ceil(spec.text.length / chunks));
  const step = targetMs / chunks;
  for (let i = 0; i < spec.text.length; i += chunkSize) {
    if (state.runId !== runId) break;
    visible = spec.text.slice(0, i + chunkSize);
    cardState.text = visible;
    cardState.tokens = estimateTokens(visible);
    setCardText(modelId, visible, true);
    tick();
    await wait(step, runId);
  }
  clearInterval(timer);
  if (state.runId !== runId) return cardState;
  cardState.text = spec.text;
  cardState.tokens = tokens;
  cardState.latencyMs = performance.now() - startedAt;
  const gen = Math.max(0.001, (cardState.latencyMs - cardState.ttftMs) / 1000);
  cardState.tps = tokens / gen;
  setCardText(modelId, spec.text, false);
  updateMetrics(modelId, cardState);
  return cardState;
}

function wait(ms, runId) {
  return new Promise((resolve) => {
    const started = performance.now();
    const tick = () => {
      if (state.runId !== runId || performance.now() - started >= ms) {
        resolve();
        return;
      }
      setTimeout(tick, Math.min(32, Math.max(8, ms / 3)));
    };
    setTimeout(tick, Math.min(32, Math.max(0, ms)));
  });
}

async function runLiveModel(modelId, prompt, runId, apiKey, startedAt) {
  const modelIds = getModelIds();
  const cardState = {
    id: modelId,
    name: MODELS.find((model) => model.id === modelId).name,
    modelId: modelIds[modelId],
    ttftMs: null,
    latencyMs: 0,
    tps: 0,
    tokens: 0,
    text: "",
    error: null,
  };
  const timer = setInterval(() => {
    if (state.runId !== runId) return;
    cardState.latencyMs = performance.now() - startedAt;
    if (cardState.ttftMs) {
      const gen = Math.max(0.001, (cardState.latencyMs - cardState.ttftMs) / 1000);
      cardState.tps = cardState.tokens / gen;
    }
    updateMetrics(modelId, cardState);
  }, 50);

  try {
    const streamed = await streamOpenRouter({
      apiKey,
      model: modelIds[modelId],
      prompt,
      signal: state.abort.signal,
      onFirstToken: (ttft) => {
        cardState.ttftMs = ttft;
      },
      onText: (text) => {
        if (state.runId !== runId) return;
        cardState.text = text;
        cardState.tokens = estimateTokens(text);
        setCardText(modelId, text, true);
      },
    });
    cardState.text = streamed.text;
    cardState.latencyMs = streamed.latencyMs;
    cardState.tokens = streamed.usage?.completion_tokens || estimateTokens(streamed.text);
    if (!cardState.ttftMs) cardState.ttftMs = streamed.latencyMs;
    const gen = Math.max(0.001, (cardState.latencyMs - (cardState.ttftMs || 0)) / 1000);
    cardState.tps = cardState.tokens / gen;
    setCardText(modelId, streamed.text || "(No text returned)", false);
    updateMetrics(modelId, cardState);
  } catch (error) {
    if (error.name === "AbortError") {
      cardState.error = "Stopped.";
    } else {
      cardState.error = error.message || "This model failed.";
    }
    cardState.latencyMs = performance.now() - startedAt;
    setCardError(modelId, cardState.error);
    updateMetrics(modelId, cardState);
  } finally {
    clearInterval(timer);
  }
  return cardState;
}

async function runRace() {
  const prompt = els.prompt.value.trim();
  if (!prompt) {
    setStatus("Enter a prompt first.");
    return;
  }
  if (state.mode === "live" && !getKey()) {
    openDrawer();
    setStatus("Add your OpenRouter key to run Live Mode.");
    return;
  }

  if (state.abort) state.abort.abort();
  state.abort = new AbortController();
  state.runId += 1;
  const runId = state.runId;
  state.running = true;
  els.runBtn.disabled = true;
  els.stopBtn.disabled = false;
  resetRaceUi();
  setStatus(state.mode === "demo" ? "Demo Benchmark streaming…" : "Live streams in flight…");

  const startedAt = performance.now();
  const models = state.order;
  const battle = currentBattle();
  const tasks = models.map((modelId) =>
    state.mode === "demo"
      ? runDemoModel(modelId, battle, runId, startedAt)
      : runLiveModel(modelId, prompt, runId, getKey(), startedAt),
  );
  const rows = await Promise.all(tasks);
  if (state.runId !== runId) return;
  state.lastResult = {
    mode: state.mode,
    prompt,
    models: Object.fromEntries(rows.map((row) => [row.id, row])),
  };
  finishRace();
}

function stopRace() {
  state.runId += 1;
  state.running = false;
  if (state.abort) state.abort.abort();
  els.runBtn.disabled = false;
  els.stopBtn.disabled = true;
  Object.keys(state.cards).forEach((modelId) => setCardText(modelId, state.cards[modelId].querySelector(".card-body").textContent, false));
  setStatus("Race stopped.");
}

els.modeDemo.addEventListener("click", () => setMode("demo"));
els.modeLive.addEventListener("click", () => setMode("live"));
els.openLive.addEventListener("click", openDrawer);
els.closeDrawer.addEventListener("click", closeDrawer);
els.backdrop.addEventListener("click", closeDrawer);
els.runBtn.addEventListener("click", runRace);
els.stopBtn.addEventListener("click", stopRace);
els.blindToggle.addEventListener("change", () => {
  if (!state.running) {
    state.revealed = !els.blindToggle.checked;
    Object.keys(state.cards).forEach(paintCard);
  }
});
els.saveKey.addEventListener("click", () => {
  const value = els.apiKey.value.trim();
  if (!value || value.includes("•")) {
    setStatus("Paste a real OpenRouter key to save it.");
    return;
  }
  localStorage.setItem(KEY_STORAGE, value);
  persistModelFields();
  updateKeyState();
  setStatus("OpenRouter key saved in this browser.");
});
els.clearKey.addEventListener("click", () => {
  localStorage.removeItem(KEY_STORAGE);
  els.apiKey.value = "";
  updateKeyState();
  setStatus("OpenRouter key cleared.");
});
els.resetModels.addEventListener("click", () => {
  localStorage.removeItem(MODEL_STORAGE);
  renderModelFields();
});
els.resetBoard.addEventListener("click", () => {
  localStorage.removeItem(BOARD_STORAGE);
  renderBoard();
});
els.pngBtn.addEventListener("click", async () => {
  const payload = buildSharePayload();
  if (!payload) return;
  try {
    const info = await downloadShareCard(payload);
    els.pngBtn.dataset.lastBytes = String(info.bytes);
    setStatus("PNG card downloaded.");
  } catch (error) {
    setStatus(error.message || "PNG export failed.");
  }
});
els.shareBtn.addEventListener("click", () => {
  const url = buildShareUrl();
  if (!url) return;
  els.shareBtn.dataset.shareUrl = url;
  window.open(url, "_blank", "noopener,noreferrer");
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !els.drawer.hidden) closeDrawer();
});

renderBattles();
renderModelToggles();
renderBoard();
els.prompt.value = currentBattle().prompt;
els.prompt.readOnly = true;
setMode("demo");
runRace();
