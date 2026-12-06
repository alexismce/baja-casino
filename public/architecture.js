(() => {
  const PAYLINES = [
    [1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0],
    [2, 2, 2, 2, 2],
    [0, 1, 2, 1, 0],
    [2, 1, 0, 1, 2],
    [0, 0, 1, 2, 2],
    [2, 2, 1, 0, 0],
    [1, 0, 1, 2, 1],
    [1, 2, 1, 0, 1],
    [0, 1, 1, 1, 0],
  ];

  const NODE_DETAILS = {
    clients: {
      layer: "LAYER 01 · CLIENT SURFACES",
      title: "Client Surfaces & Renderers",
      summary: "Phaser 4 drives 2D felt tables and reel animation while Babylon.js lazy-loads only for high-bet 3D slot reels, falling back cleanly if WebGL is unavailable.",
      facts: [
        ["Primary Engine", "Phaser 4 (local bundle)"],
        ["3D Acceleration", "Babylon.js (on-demand)"],
        ["Routes", "/, /table-room, /slots-club, /arcade, /architecture, /admin"],
      ],
    },
    gateway: {
      layer: "LAYER 02 · GATEWAY & GUARDRAILS",
      title: "HTTP & Socket.IO Gateway",
      summary: "Single Node.js HTTP server multiplexing static routes, REST APIs, and Socket.IO WebSockets on port 3000 with CSP, same-origin checks, and sliding-window rate limiting.",
      facts: [
        ["Entry", "server.js + src/app.js"],
        ["Rate Limit", "20 requests / 10s"],
        ["Session Auth", "HttpOnly Cookie"],
      ],
    },
    idempotency: {
      layer: "LAYER 03 · RECEIPT GUARD",
      title: "Command Idempotency Engine",
      summary: "Every instant wager hashes the normalized payload with SHA-256 and writes a receipt inside the same database transaction as the balance mutation.",
      facts: [
        ["Module", "src/application/game-idempotency.js"],
        ["Replay Behavior", "Returns original receipt"],
        ["Conflict Code", "HTTP 409 / request_conflict"],
      ],
    },
    engines: {
      layer: "LAYER 04 · AUTHORITATIVE RNG",
      title: "Authoritative Game Engines",
      summary: "All outcomes are computed server-side using Node crypto.randomInt fairness helpers across Slots, Blackjack, Baccarat, Video Poker, Three Card Poker, Roulette, Craps, Dice, and Coin Toss.",
      facts: [
        ["Fairness", "node:crypto randomInt"],
        ["Instant & Tables", "Slots, Baccarat, 3-Card, Roulette, Craps"],
        ["Stateful Games", "Blackjack, Video Poker"],
      ],
    },
    sqlite: {
      layer: "LAYER 05 · PERSISTENCE",
      title: "SQLite WAL Ledger",
      summary: "Stores anonymous guest sessions, player accounts, active Blackjack/Poker states, achievements, demo wallet transfers, and game receipts in one ACID transaction.",
      facts: [
        ["Module", "src/session-store.js"],
        ["Journal Mode", "WAL + Foreign Keys ON"],
        ["Health Check", "GET /api/health"],
      ],
    },
    operator: {
      layer: "CONTROL PLANE · OPERATOR",
      title: "Operator Controls & Live Broadcast",
      summary: "Token-protected admin console supporting live reel weight adjustments, per-game kill-switches, maintenance mode, lobby banners, and support ticket reviews.",
      facts: [
        ["Module", "src/operator-controls.js"],
        ["Realtime Event", "lobby_event / lobby_config_updated"],
        ["Console", "/admin"],
      ],
    },
  };

  const STATE_MACHINES = {
    blackjack: {
      states: [
        { id: "IDLE", x: 30, y: 65, title: "Idle / Ready", desc: "Awaiting blackjack_deal with 1–100 demo bet." },
        { id: "DEAL", x: 205, y: 65, title: "Deal 2+2", desc: "Server deals 2 player cards and 2 dealer cards (1 hole card hidden). Natural 21 settles immediately at 3:2." },
        { id: "TURN", x: 390, y: 65, title: "Player Turn", desc: "Legal actions computed per hand: Hit, Stand, Split (equal rank), or Double (2-card hand)." },
        { id: "DEALER", x: 580, y: 65, title: "Dealer Draw", desc: "Once all player hands stand or bust, dealer reveals hole card and draws to 17." },
        { id: "SETTLE", x: 745, y: 65, title: "Settled", desc: "Payout credited atomically, hand cleared, and achievements evaluated." },
      ],
      edges: [
        "M 145 95 L 203 95",
        "M 320 95 L 388 95",
        "M 505 95 L 578 95",
        "M 695 95 L 743 95",
      ],
    },
    poker: {
      states: [
        { id: "IDLE", x: 30, y: 65, title: "Idle / Ready", desc: "Awaiting video_poker_deal with 1–100 demo bet." },
        { id: "DEAL5", x: 225, y: 65, title: "Deal 5 Cards", desc: "Server shuffles a 52-card deck via crypto.randomInt and persists deck + hand in session." },
        { id: "HOLD", x: 435, y: 65, title: "Select Holds", desc: "Player chooses 0–5 card indices to hold; state survives page reloads via video_poker_resume." },
        { id: "DRAW", x: 645, y: 65, title: "Draw & Paytable", desc: "Unheld cards are replaced from remaining deck and scored against Jacks-or-Better paytable." },
      ],
      edges: [
        "M 155 95 L 223 95",
        "M 355 95 L 433 95",
        "M 565 95 L 643 95",
      ],
    },
  };

  let activePayline = 0;
  let patternCells = Array(9).fill(false);
  patternCells[3] = true;
  patternCells[4] = true;
  patternCells[5] = true;
  let traceTimer = null;

  function selectNode(nodeKey) {
    const detail = NODE_DETAILS[nodeKey] ?? NODE_DETAILS.clients;
    document.querySelectorAll(".topo-node").forEach((el) => {
      el.classList.toggle("active", el.dataset.node === nodeKey);
    });
    document.querySelector("#node-layer").textContent = detail.layer;
    document.querySelector("#node-title").textContent = detail.title;
    document.querySelector("#node-summary").textContent = detail.summary;
    const factsEl = document.querySelector("#node-facts");
    factsEl.replaceChildren();
    for (const [k, v] of detail.facts) {
      const wrap = document.createElement("div");
      const dt = document.createElement("dt");
      dt.textContent = k;
      const dd = document.createElement("dd");
      dd.textContent = v;
      wrap.append(dt, dd);
      factsEl.append(wrap);
    }
  }

  function clearTrace() {
    if (traceTimer) {
      clearTimeout(traceTimer);
      traceTimer = null;
    }
    document.querySelectorAll(".topo-edge").forEach((e) => e.classList.remove("active"));
    document.querySelectorAll(".topo-node").forEach((n) => n.classList.remove("ping"));
    document.querySelector("#topo-pulse")?.classList.remove("visible");
  }

  function runTrace(steps, caption) {
    clearTrace();
    const log = document.querySelector("#trace-log");
    const captionEl = document.querySelector("#trace-caption");
    const pulse = document.querySelector("#topo-pulse");
    log.replaceChildren();
    captionEl.textContent = caption;

    let idx = 0;
    function next() {
      if (idx >= steps.length) {
        pulse?.classList.remove("visible");
        return;
      }
      const step = steps[idx];
      document.querySelectorAll(".topo-node").forEach((n) => n.classList.remove("ping"));
      const nodeEl = document.querySelector(`.topo-node[data-node="${step.node}"]`);
      nodeEl?.classList.add("ping");
      if (step.edge) document.querySelector(`#${step.edge}`)?.classList.add("active");
      if (pulse && step.pos) {
        pulse.setAttribute("cx", String(step.pos[0]));
        pulse.setAttribute("cy", String(step.pos[1]));
        pulse.classList.add("visible");
      }
      selectNode(step.node);
      const li = document.createElement("li");
      li.textContent = step.text;
      log.append(li);
      idx += 1;
      traceTimer = setTimeout(next, 520);
    }
    next();
  }

  function renderPaylineSvg(lineIdx) {
    activePayline = lineIdx;
    const line = PAYLINES[lineIdx];
    document.querySelectorAll(".payline-btn").forEach((btn, i) => {
      btn.classList.toggle("active", i === lineIdx);
      btn.setAttribute("aria-pressed", String(i === lineIdx));
    });
    const svg = document.querySelector("#payline-svg");
    const cols = 5;
    const rows = 3;
    const cellW = 86;
    const cellH = 56;
    const startX = 46;
    const startY = 30;

    const parts = [];
    const points = [];
    for (let c = 0; c < cols; c += 1) {
      const cx = startX + c * (cellW + 10) + cellW / 2;
      const cy = startY + line[c] * (cellH + 10) + cellH / 2;
      points.push(`${cx},${cy}`);
      for (let r = 0; r < rows; r += 1) {
        const x = startX + c * (cellW + 10);
        const y = startY + r * (cellH + 10);
        const hit = line[c] === r;
        parts.push(
          `<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" rx="8" fill="${hit ? "#1b3a30" : "#121c18"}" stroke="${hit ? "#e6c77e" : "rgba(255,255,255,0.12)"}" stroke-width="${hit ? 2 : 1}" />`,
          `<text x="${x + cellW / 2}" y="${y + cellH / 2 + 4}" text-anchor="middle" fill="${hit ? "#f4dca1" : "#7e8e84"}" font-size="12" font-family="monospace">R${c + 1}·${r + 1}</text>`,
        );
      }
    }
    parts.push(
      `<polyline points="${points.join(" ")}" fill="none" stroke="#5eead4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.9" />`,
    );
    svg.innerHTML = parts.join("");
    document.querySelector("#payline-readout").textContent =
      `Showing Line ${lineIdx + 1} · Row Path [${line.map((r) => r + 1).join(", ")}]`;
  }

  function renderPatternGrid() {
    const grid = document.querySelector("#pattern-grid");
    const winningRows = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
    ];
    const completed = winningRows.filter((indices) => indices.every((i) => patternCells[i]));
    const highlighted = new Set(completed.flat());

    grid.replaceChildren();
    patternCells.forEach((active, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pattern-cell${active ? " active" : ""}${highlighted.has(index) ? " bonus-line" : ""}`;
      btn.setAttribute("aria-pressed", String(active));
      btn.textContent = active ? "✦" : "·";
      btn.addEventListener("click", () => {
        patternCells[index] = !patternCells[index];
        renderPatternGrid();
      });
      grid.append(btn);
    });

    document.querySelector("#pattern-readout").textContent =
      `${completed.length} completed ${completed.length === 1 ? "line" : "lines"} · Bonus award: +${completed.length}× line bet`;
  }

  function renderStateMachine(kind) {
    const machine = STATE_MACHINES[kind] ?? STATE_MACHINES.blackjack;
    document.querySelector("#sm-blackjack-btn").classList.toggle("active", kind === "blackjack");
    document.querySelector("#sm-blackjack-btn").setAttribute("aria-pressed", String(kind === "blackjack"));
    document.querySelector("#sm-poker-btn").classList.toggle("active", kind === "poker");
    document.querySelector("#sm-poker-btn").setAttribute("aria-pressed", String(kind === "poker"));

    const svg = document.querySelector("#sm-svg");
    const detail = document.querySelector("#sm-detail");
    const edgesMarkup = machine.edges
      .map((d) => `<path d="${d}" stroke="#5eead4" stroke-width="2" fill="none" />`)
      .join("");
    const nodesMarkup = machine.states
      .map(
        (s, i) => `
          <g class="sm-node" data-idx="${i}" tabindex="0" role="button" style="cursor:pointer">
            <rect x="${s.x}" y="${s.y}" width="115" height="60" rx="10" fill="${i === 0 ? "#18332b" : "#121d19"}" stroke="#e6c77e" stroke-width="1.4" />
            <text x="${s.x + 57}" y="${s.y + 26}" text-anchor="middle" fill="#5eead4" font-size="10" font-weight="700">${s.id}</text>
            <text x="${s.x + 57}" y="${s.y + 44}" text-anchor="middle" fill="#f4f1e8" font-size="11.5" font-weight="600">${s.title}</text>
          </g>`,
      )
      .join("");
    svg.innerHTML = edgesMarkup + nodesMarkup;

    const showState = (index) => {
      const s = machine.states[index] ?? machine.states[0];
      detail.innerHTML = `<strong>${s.id} — ${s.title}:</strong> ${s.desc}`;
    };
    showState(0);
    svg.querySelectorAll(".sm-node").forEach((el) => {
      el.addEventListener("click", () => showState(Number(el.dataset.idx)));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          showState(Number(el.dataset.idx));
        }
      });
    });
  }

  async function probeLiveSpec() {
    const statusEl = document.querySelector("#spec-status");
    const socketsEl = document.querySelector("#spec-sockets");
    const journalEl = document.querySelector("#spec-journal");
    const rtpEl = document.querySelector("#spec-rtp");
    try {
      const started = performance.now();
      const res = await fetch("/api/architecture/spec", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const elapsed = Math.round(performance.now() - started);

      statusEl.textContent = data.database?.ok ? `Healthy (${elapsed}ms)` : "Degraded";
      socketsEl.textContent = String(data.runtime?.activeSockets ?? 0);
      journalEl.textContent = String(data.database?.journalMode ?? "wal").toUpperCase();

      const baseRtp = Number(data.slots?.theoreticalRtp ?? 0);
      const fortuneRtp = Number(data.slots?.fortuneTheoreticalRtp ?? 0);
      rtpEl.textContent = `${(baseRtp * 100).toFixed(1)}%`;
      document.querySelector("#rtp-base").textContent = `${(baseRtp * 100).toFixed(2)}%`;
      document.querySelector("#rtp-fortune").textContent = `${(fortuneRtp * 100).toFixed(2)}%`;

      const weights = data.slots?.weights ?? {};
      const total = Object.values(weights).reduce((acc, val) => acc + Number(val || 0), 0) || 1;
      const bars = document.querySelector("#weight-bars");
      bars.replaceChildren();
      for (const [symbol, weight] of Object.entries(weights)) {
        const pct = ((Number(weight) / total) * 100).toFixed(1);
        const row = document.createElement("div");
        row.className = "weight-row";
        row.innerHTML = `
          <div class="weight-row-head">
            <span>${symbol}</span>
            <span>weight ${weight} · ${pct}%</span>
          </div>
          <div class="weight-track"><div class="weight-fill" style="width:${pct}%"></div></div>
        `;
        bars.append(row);
      }
    } catch (error) {
      statusEl.textContent = "Offline";
      console.error("Could not load architecture spec:", error);
    }
  }

  document.querySelectorAll(".topo-node").forEach((el) => {
    el.addEventListener("click", () => selectNode(el.dataset.node));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectNode(el.dataset.node);
      }
    });
  });

  document.querySelector("#sim-play-round")?.addEventListener("click", () => {
    runTrace(
      [
        { node: "clients", edge: "edge-1", pos: [192, 110], text: "1. Client emits place_bet { game: 'slots', bet: 5, requestId }" },
        { node: "gateway", edge: "edge-2", pos: [410, 110], text: "2. Gateway verifies session cookie, origin & rate limit" },
        { node: "idempotency", edge: "edge-3", pos: [630, 110], text: "3. Receipt Guard hashes command; no duplicate receipt found" },
        { node: "engines", edge: "edge-4", pos: [745, 188], text: "4. RNG selects 5×3 symbols, paylines & crossword bonus" },
        { node: "sqlite", edge: "edge-6", pos: [240, 265], text: "5. SQLite WAL commits balance update + receipt atomically" },
      ],
      "Tracing fresh authoritative round through all 5 layers…",
    );
  });

  document.querySelector("#sim-idempotent-replay")?.addEventListener("click", () => {
    runTrace(
      [
        { node: "clients", edge: "edge-1", pos: [192, 110], text: "1. Reconnecting client retries same requestId" },
        { node: "gateway", edge: "edge-2", pos: [410, 110], text: "2. Gateway passes command to Receipt Guard" },
        { node: "idempotency", edge: "edge-5", pos: [520, 220], text: "3. Hash matches stored game_receipts row — RNG skipped!" },
        { node: "sqlite", edge: "edge-6", pos: [240, 265], text: "4. Original response replayed with zero extra balance deduction" },
      ],
      "Tracing idempotent command replay (prevents double-charges)…",
    );
  });

  document.querySelector("#sim-reset")?.addEventListener("click", () => {
    clearTrace();
    document.querySelector("#trace-log").replaceChildren();
    document.querySelector("#trace-caption").textContent = "Trace cleared. Select any node or run a simulation.";
  });

  document.querySelector("#probe-live")?.addEventListener("click", () => {
    void probeLiveSpec();
  });

  const paylineBtns = document.querySelector("#payline-buttons");
  PAYLINES.forEach((_, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "payline-btn";
    btn.textContent = `L${idx + 1}`;
    btn.addEventListener("click", () => renderPaylineSvg(idx));
    paylineBtns.append(btn);
  });

  document.querySelector("#sm-blackjack-btn")?.addEventListener("click", () => renderStateMachine("blackjack"));
  document.querySelector("#sm-poker-btn")?.addEventListener("click", () => renderStateMachine("poker"));

  selectNode("clients");
  renderPaylineSvg(0);
  renderPatternGrid();
  renderStateMachine("blackjack");
  void probeLiveSpec();
})();
