import { buildGenerated, buildCustom, buildQuick, buildPreset, PRESETS, LEVELS, PREP, planSeconds, locate, rebuild, exercise } from "./engine.js";
import { figureSVG, setExercise, tick } from "./figure.js";
import { EXERCISES } from "./exercises.js";
const EXERCISE_NAMES = EXERCISES.filter((e) => !e.role || e.role === "routine").map((e) => e.name);

/* ---------- storage ---------- */
const KEY = "hiit.v1";
const SPEED = Math.max(1, Number(new URLSearchParams(location.search).get("speed")) || 1);
const DEFAULTS = {
  version: 1,
  settings: { voice: true, beeps: true },
  prefs: { minutes: 20, level: "medium", kit: [], work: 40, rest: 20, rounds: 8 },
  custom: { moves: ["Push-ups", "Squats", "Plank"], work: 60, rest: 10, rounds: 3, roundRest: 30 },
  history: [],
  active: null,
};
let storageNote = "";
let D = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULTS);
    const d = JSON.parse(raw);
    return { ...structuredClone(DEFAULTS), ...d, settings: { ...DEFAULTS.settings, ...d.settings }, prefs: { ...DEFAULTS.prefs, ...d.prefs }, custom: { ...DEFAULTS.custom, ...d.custom }, history: Array.isArray(d.history) ? d.history : [] };
  } catch (e) {
    storageNote = "This browser is blocking storage, so workouts won't be saved. Open the app from your Home Screen, not a private tab.";
    return structuredClone(DEFAULTS);
  }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(D)); }
  catch (e) { storageNote = "Couldn't save. Your phone may be out of storage."; }
}

/* ---------- formatting ---------- */
const clock = (s) => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const mins = (s) => { const m = Math.round(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
const kitWords = (kit) => (kit.length ? "bodyweight, " + kit.map((k) => (k === "db" ? "dumbbells" : "kettlebell")).join(" and ") : "bodyweight only");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const weekStart = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const when = (iso) => new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function weekInfo() {
  const now = new Date(), start = weekStart(now);
  const on = new Set();
  let count = 0, secs = 0;
  for (const h of D.history) {
    const d = new Date(h.at);
    if (d >= start) { on.add((d.getDay() + 6) % 7); count++; secs += h.secs; }
  }
  // weekly streak: consecutive weeks with at least one workout, this week counts once it has one
  const weeks = new Set(D.history.map((h) => weekStart(h.at).getTime()));
  let streak = 0, w = new Date(start);
  if (!weeks.has(w.getTime())) w.setDate(w.getDate() - 7);
  while (weeks.has(w.getTime())) { streak++; w.setDate(w.getDate() - 7); }
  const total = D.history.reduce((a, h) => a + h.secs, 0);
  return { on, count, secs, streak, total, today: (now.getDay() + 6) % 7, thisWeek: weeks.has(start.getTime()) };
}

/* ---------- audio, voice, wake lock ---------- */
let ctx = null, voice = null, wake = null;
function unlockAudio() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== "running") ctx.resume();
    const s = ctx.createBufferSource();
    s.buffer = ctx.createBuffer(1, 1, 22050);
    s.connect(ctx.destination);
    s.start(0);
  } catch (e) {}
  try {
    if ("speechSynthesis" in window) {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      speechSynthesis.speak(u);
    }
  } catch (e) {}
}
function beep(freq = 880, dur = 0.12, vol = 0.4) {
  if (!D.settings.beeps || !ctx) return;
  try {
    if (ctx.state !== "running") ctx.resume();
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = "triangle";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.03);
  } catch (e) {}
}
function pickVoice() {
  if (!("speechSynthesis" in window)) return;
  const vs = speechSynthesis.getVoices();
  voice = vs.find((v) => v.lang === "en-GB" && /Daniel|Kate|Serena|Arthur|Martha/.test(v.name)) || vs.find((v) => v.lang === "en-GB") || vs.find((v) => v.lang && v.lang.startsWith("en")) || null;
}
if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function say(text) {
  if (!D.settings.voice || !("speechSynthesis" in window) || !text) return;
  try {
    if (speechSynthesis.speaking) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = "en-GB";
    u.rate = 1.03;
    speechSynthesis.speak(u);
  } catch (e) {}
}
async function keepAwake() {
  try { if (D.active && "wakeLock" in navigator && !wake) { wake = await navigator.wakeLock.request("screen"); wake.addEventListener("release", () => { wake = null; }); } } catch (e) {}
}
function releaseWake() { try { wake && wake.release(); } catch (e) {} wake = null; }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && D.active) { keepAwake(); unlockAudio(); } });

/* ---------- app state ---------- */
const root = document.getElementById("app");
const ui = { view: "home", plan: null, result: null, sheet: null };

function render() {
  if (D.active) return; // the player owns the screen
  let html = "";
  if (ui.view === "home") html = homeView();
  else if (ui.view === "history") html = historyView();
  else if (ui.view === "preview") html = previewView();
  else if (ui.view === "done") html = doneView();
  if (ui.view === "home" || ui.view === "history") html += tabs();
  if (ui.sheet) html += sheetView();
  root.innerHTML = html;
  root.querySelectorAll("[data-fig]").forEach((slot) => slot.replaceWith(figureSVG(exercise(slot.dataset.fig), { animate: false }).svg));
}

function tabs() {
  const t = (v, label) => `<button data-act="tab" data-v="${v}" ${ui.view === v ? 'aria-current="page"' : ""}>${label}</button>`;
  return `<nav class="tabs" aria-label="Sections">${t("home", "Train")}${t("history", "History")}</nav>`;
}

function weekStrip() {
  const w = weekInfo();
  const days = DAYS.map((d, i) => `<div class="day${w.on.has(i) ? " on" : ""}${i === w.today ? " today" : ""}">${d}<i></i><span class="vh">${w.on.has(i) ? "trained" : "no workout"}</span></div>`).join("");
  let note;
  if (!D.history.length) note = "Finish a workout and this week fills in.";
  else if (w.streak > 1) note = `${w.streak} weeks in a row. ${w.count ? `${w.count} this week, ${mins(w.secs)}.` : "Train this week to keep it going."}`;
  else note = w.count ? `${w.count} workout${w.count > 1 ? "s" : ""} this week, ${mins(w.secs)}.` : "Nothing yet this week.";
  return `<div class="week" aria-label="This week">${days}</div><p class="week-note">${note}</p>`;
}

function seg(act, options, current) {
  return `<div class="seg" role="group">${options.map(([v, label]) => `<button data-act="${act}" data-v="${v}" aria-pressed="${String(current) === String(v)}">${label}</button>`).join("")}</div>`;
}

function homeView() {
  const p = D.prefs;
  const q = buildQuick({ work: p.work, rest: p.rest, rounds: p.rounds });
  const formats = PRESETS.map((pr) => {
    const len = planSeconds(buildPreset(pr.id, { level: p.level, kit: p.kit, seed: 1 })) - PREP;
    return `<button class="format" data-act="preset" data-v="${pr.id}"><h3>${pr.name}</h3><span class="len num">${Math.round(len / 60)} min</span><p>${pr.blurb}</p></button>`;
  }).join("");
  const stepper = (key, label, unit) => `<div class="stepper"><span>${label}</span><div class="ctl"><button data-act="qstep" data-k="${key}" data-d="-1" aria-label="Less ${label.toLowerCase()}">&minus;</button><output class="num" aria-live="polite">${p[key]}${unit}</output><button data-act="qstep" data-k="${key}" data-d="1" aria-label="More ${label.toLowerCase()}">+</button></div></div>`;
  return `<main class="screen">
    <h1 class="wordmark">HIIT</h1>
    ${weekStrip()}
    <section class="build" aria-labelledby="build-h">
      <h2 id="build-h">Build a workout</h2>
      <div class="field"><span class="field-label">Time</span>${seg("minutes", [[10, "10"], [15, "15"], [20, "20"], [30, "30"], [45, "45"]], p.minutes)}</div>
      <div class="field"><span class="field-label">Level</span>${seg("level", Object.entries(LEVELS).map(([k, v]) => [k, v.label]), p.level)}</div>
      <div class="field"><span class="field-label">Kit</span><div class="seg" role="group">
        <button data-act="kit" data-v="db" aria-pressed="${p.kit.includes("db")}">Dumbbells</button>
        <button data-act="kit" data-v="kb" aria-pressed="${p.kit.includes("kb")}">Kettlebell</button></div>
        <p class="hint">${LEVELS[p.level].work}s work, ${LEVELS[p.level].rest}s rest. Bodyweight moves are always in.</p></div>
      <button class="btn btn-dark" data-act="build">Build workout</button>
    </section>
    ${customView()}
    <section class="section" aria-labelledby="fmt-h">
      <h2 id="fmt-h">Formats</h2>
      <p class="muted" style="margin:-6px 0 14px">Moves are picked for your level and kit.</p>
      <div class="formats">${formats}</div>
    </section>
    <section class="section" aria-labelledby="q-h">
      <h2 id="q-h">Quick timer</h2>
      <div class="quick">
        ${stepper("work", "Work", "s")}${stepper("rest", "Rest", "s")}${stepper("rounds", "Rounds", "")}
        <p class="total num">Total ${clock(planSeconds(q) - PREP)}, plus ${PREP}s to get ready.</p>
        <button class="btn btn-primary" data-act="quick">Start timer</button>
      </div>
    </section>
    ${storageNote ? `<p class="notice">${storageNote}</p>` : ""}
  </main>`;
}

function customView() {
  const c = D.custom;
  const plan = buildCustom(c);
  const count = c.moves.filter((m) => m.trim()).length;
  const rows = c.moves.map((m, i) => `<li class="my-row"><label class="vh" for="my-${i}">Exercise ${i + 1}</label><input id="my-${i}" class="my-input" data-i="${i}" value="${esc(m)}" placeholder="Exercise name" list="library" autocomplete="off" enterkeyhint="done"><button class="my-remove" data-act="my-remove" data-v="${i}" aria-label="Remove ${esc(m || "exercise " + (i + 1))}">Remove</button></li>`).join("");
  const stepper = (key, label, unit, help) => `<div class="stepper"><span>${label}${help ? `<small class="muted">${help}</small>` : ""}</span><div class="ctl"><button data-act="qstep" data-s="custom" data-k="${key}" data-d="-1" aria-label="Less ${label.toLowerCase()}">&minus;</button><output class="num" aria-live="polite">${key === "work" && c.work >= 60 ? clock(c.work) : c[key] + unit}</output><button data-act="qstep" data-s="custom" data-k="${key}" data-d="1" aria-label="More ${label.toLowerCase()}">+</button></div></div>`;
  return `<section class="section" aria-labelledby="my-h">
    <h2 id="my-h">My workout</h2>
    <p class="muted" style="margin:-6px 0 14px">Your own exercises, in your order.</p>
    <div class="quick">
      <ol class="my-list">${rows}</ol>
      <button class="add-move" data-act="my-add">Add exercise</button>
      ${stepper("work", "Each exercise", "s")}${stepper("rest", "Rest between", "s")}${stepper("rounds", "Rounds", "")}${stepper("roundRest", "Rest between rounds", "s")}
      <p class="total num">${count ? `Total ${clock(planSeconds(plan) - PREP)}: ${count} exercise${count === 1 ? "" : "s"}, ${c.rounds} round${c.rounds === 1 ? "" : "s"}.` : "Add at least one exercise."}</p>
      <button class="btn btn-primary" data-act="my-start" ${count ? "" : "disabled"}>Start my workout</button>
    </div>
    <datalist id="library">${[...new Set(EXERCISE_NAMES)].map((n) => `<option value="${esc(n)}">`).join("")}</datalist>
  </section>`;
}

function groups(plan) {
  const out = [];
  let cur = null;
  const add = (title, kind) => { cur = { title, kind, moves: new Map(), secs: 0 }; out.push(cur); };
  let circuit = 0, block = 0;
  plan.steps.forEach((s, i) => {
    if (s.kind === "prep") return;
    if (s.kind === "rest" && s.label === "Breather") { out.push({ breather: true, secs: s.secs }); cur = null; return; }
    if (s.kind === "warm" && (!cur || cur.kind !== "warm")) add("Warm-up", "warm");
    if (s.kind === "cool" && (!cur || cur.kind !== "cool")) add("Cool-down", "cool");
    if (s.kind === "emom" && !cur) add("Every minute on the minute", "emom");
    if (s.kind === "amrap") { add("As many rounds as you can", "amrap"); s.list.forEach((m) => cur.moves.set(m.ex, { n: 1, reps: m.reps, secs: [] })); cur.secs = s.secs; return; }
    if (s.kind === "work" && (!cur || cur.kind !== "work")) {
      const name = plan.source.type === "generated" ? `Circuit ${++circuit}` : plan.source.id === "tabata4" ? `Tabata ${++block}` : plan.source.id === "morning" ? "Nine moves" : "Main set";
      add(name, "work");
    }
    if (!cur) return;
    cur.secs += s.secs;
    const key = s.name ? "name:" + s.name : s.ex;
    if (key) {
      const m = cur.moves.get(key) || { n: 0, reps: s.reps, secs: [], ex: s.ex, name: s.name };
      m.n++; m.secs.push(s.secs);
      cur.moves.set(key, m);
    }
  });
  return out;
}

function previewView() {
  const plan = ui.plan;
  const total = planSeconds(plan) - PREP;
  const src = plan.source;
  const level = LEVELS[src.level] ? LEVELS[src.level].label : "";
  const fixed = src.id === "morning";
  const body = groups(plan).map((g) => {
    if (g.breather) return `<div class="breather">${g.secs === 60 ? "One minute" : clock(g.secs)} breather</div>`;
    const rows = [...g.moves].map(([id, m]) => {
      const ex = m.ex ? exercise(m.ex) : exercise(id);
      const name = m.name || (ex && ex.name);
      const lo = Math.min(...(m.secs.length ? m.secs : [0])), hi = Math.max(...(m.secs.length ? m.secs : [0]));
      let amount;
      if (g.kind === "amrap") amount = `${m.reps} reps`;
      else if (g.kind === "emom") amount = `${m.reps} reps, ${m.n} times`;
      else amount = `${lo === hi ? lo + "s" : `${lo} to ${hi}s`}${m.n > 1 ? `, ${m.n} times` : ""}`;
      return `<li class="move">${ex ? `<span data-fig="${ex.id}"></span>` : `<span class="fig-blank num" aria-hidden="true">${[...g.moves.keys()].indexOf(id) + 1}</span>`}<span class="move-text"><span class="move-name">${esc(name)}</span>${ex && ex.role === "routine" && ex.cue ? `<span class="move-cue">${esc(ex.cue)}</span>` : ""}</span><span class="amount num">${amount}</span></li>`;
    }).join("");
    return `<section class="group"><div class="group-head"><h3>${g.title}</h3><span class="num">${clock(g.secs)}</span></div><ul class="moves">${rows}</ul></section>`;
  }).join("");
  return `<main class="screen">
    <button class="back" data-act="tab" data-v="home">Back</button>
    <h1 class="preview-title">${esc(plan.title)}</h1>
    <p class="meta">${fixed ? `${mins(total)} in total. 60 seconds each, 10 seconds rest between.` : `${mins(total)} in total. ${level}, ${kitWords(src.kit || [])}.`}</p>
    <div class="actions"><button class="btn btn-primary" data-act="start">Start workout</button>${fixed ? "" : '<button class="btn btn-ghost" data-act="shuffle">Shuffle moves</button>'}</div>
    ${body}
  </main>`;
}

function doneView() {
  const r = ui.result, w = weekInfo();
  return `<main class="screen">
    <h1 class="done-title">${r.completed ? "Workout done" : "Saved"}</h1>
    <p class="meta">${esc(r.title)}</p>
    <div class="stats">
      <div class="stat"><b class="num">${clock(r.secs)}</b><span>Time</span></div>
      <div class="stat"><b class="num">${r.rounds != null ? r.rounds : r.intervals}</b><span>${r.rounds != null ? "Rounds" : "Work intervals"}</span></div>
      <div class="stat"><b class="num">${w.count}</b><span>Workouts this week</span></div>
      <div class="stat"><b class="num">${w.streak}</b><span>Week streak</span></div>
    </div>
    <button class="btn btn-primary" data-act="tab" data-v="home">Back to start</button>
  </main>`;
}

function historyView() {
  const w = weekInfo();
  const list = D.history.slice().reverse().map((h) => `<li><div><h3>${esc(h.title)}</h3><p class="when">${when(h.at)}${h.completed ? "" : ", ended early"}</p></div><span class="dur num">${clock(h.secs)}</span><button class="remove" data-act="ask-remove" data-v="${esc(h.id)}">Remove</button></li>`).join("");
  const sw = (k, label, help) => `<div class="toggle"><div><h3>${label}</h3><p class="muted" style="font-size:15px">${help}</p></div><button class="switch" role="switch" aria-checked="${D.settings[k]}" aria-label="${label}" data-act="setting" data-v="${k}"></button></div>`;
  return `<main class="screen">
    <h1 class="wordmark">History</h1>
    <div class="stats" style="margin-top:0">
      <div class="stat"><b class="num">${w.count}</b><span>Workouts this week</span></div>
      <div class="stat"><b class="num">${mins(w.secs)}</b><span>Trained this week</span></div>
      <div class="stat"><b class="num">${w.streak}</b><span>Week streak</span></div>
      <div class="stat"><b class="num">${mins(w.total)}</b><span>All time</span></div>
    </div>
    ${D.history.length ? `<ul class="hist">${list}</ul>` : `<p class="empty">No workouts yet. Finish one and it appears here, along with your weekly streak.</p>`}
    <section class="section"><h2>Sound</h2><div class="panel">
      ${sw("voice", "Voice", "Says each move, rests and what's next.")}
      ${sw("beeps", "Beeps", "Counts down the last three seconds.")}
    </div><p class="notice">Keep the screen on during a workout. If the phone locks, sound may stop.</p></section>
    <section class="section"><h2>Backup</h2>
      <p class="muted">Your history lives on this phone only. Save a copy now and then.</p>
      <div class="links"><button data-act="export">Download backup</button><button data-act="import">Restore backup</button></div>
      <input type="file" id="restore" accept="application/json,.json" hidden>
    </section>
  </main>`;
}

function sheetView() {
  const s = ui.sheet;
  return `<div class="sheet-bg" data-act="sheet-bg"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-h">
    <h2 id="sheet-h">${s.title}</h2><p>${s.text}</p>
    ${s.buttons.map((b, i) => `<button class="btn ${i ? "btn-ghost" : "btn-primary"}" data-act="sheet" data-v="${i}">${b.label}</button>`).join("")}
  </div></div>`;
}

/* ---------- actions ---------- */
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const actions = {
  tab: (b) => { ui.view = b.dataset.v; ui.sheet = null; render(); scrollTo(0, 0); },
  minutes: (b) => { D.prefs.minutes = Number(b.dataset.v); save(); render(); },
  level: (b) => { D.prefs.level = b.dataset.v; save(); render(); },
  kit: (b) => { const k = b.dataset.v, kit = D.prefs.kit; D.prefs.kit = kit.includes(k) ? kit.filter((x) => x !== k) : [...kit, k]; save(); render(); },
  build: () => { const p = D.prefs; ui.plan = buildGenerated({ minutes: p.minutes, level: p.level, kit: p.kit }); ui.view = "preview"; render(); scrollTo(0, 0); },
  preset: (b) => { ui.plan = buildPreset(b.dataset.v, { level: D.prefs.level, kit: D.prefs.kit }); ui.view = "preview"; render(); scrollTo(0, 0); },
  shuffle: () => { ui.plan = rebuild(ui.plan, Date.now()); render(); },
  qstep: (b) => {
    const k = b.dataset.k, d = Number(b.dataset.d), obj = b.dataset.s === "custom" ? D.custom : D.prefs;
    const lim = { work: [5, 600, obj[k] >= 60 && !(d < 0 && obj[k] === 60) ? 15 : 5], rest: [0, 300, 5], rounds: [1, 20, 1], roundRest: [0, 300, 15] }[k];
    obj[k] = clamp(obj[k] + d * lim[2], lim[0], lim[1]);
    save(); render();
  },
  "my-add": () => { D.custom.moves.push(""); save(); render(); const ins = root.querySelectorAll(".my-input"); ins[ins.length - 1].focus(); },
  "my-remove": (b) => { D.custom.moves.splice(Number(b.dataset.v), 1); save(); render(); },
  "my-start": () => { syncInputs(); const c = D.custom; if (c.moves.some((m) => m.trim())) startWorkout(buildCustom(c)); },
  quick: () => { const p = D.prefs; startWorkout(buildQuick({ work: p.work, rest: p.rest, rounds: p.rounds })); },
  start: () => startWorkout(ui.plan),
  setting: (b) => { D.settings[b.dataset.v] = !D.settings[b.dataset.v]; save(); render(); },
  "ask-remove": (b) => {
    const h = D.history.find((x) => x.id === b.dataset.v);
    ui.sheet = { title: "Remove workout?", text: `${esc(h.title)}, ${when(h.at)}. This can't be undone.`, buttons: [
      { label: "Remove", fn: () => { D.history = D.history.filter((x) => x.id !== h.id); save(); } },
      { label: "Keep it", fn: () => {} },
    ] };
    render();
  },
  sheet: (b) => { const s = ui.sheet; ui.sheet = null; s.buttons[Number(b.dataset.v)].fn(); if (!D.active) render(); else closeSheet(); },
  "sheet-bg": (b, e) => { if (e.target === b) { ui.sheet = null; if (D.active) closeSheet(); else render(); } },
  export: () => {
    const blob = new Blob([JSON.stringify({ app: "hiit", version: 1, exported: new Date().toISOString(), history: D.history, settings: D.settings, prefs: D.prefs }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `hiit-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  import: () => {
    const input = document.getElementById("restore");
    input.onchange = async () => {
      try {
        const d = JSON.parse(await input.files[0].text());
        if (d.app !== "hiit" || !Array.isArray(d.history)) throw new Error("not a backup");
        const have = new Set(D.history.map((h) => h.id));
        const added = d.history.filter((h) => h && h.id && h.at && !have.has(h.id));
        D.history = [...D.history, ...added].sort((a, b) => a.at.localeCompare(b.at));
        save();
        ui.sheet = { title: "Backup restored", text: `${added.length} workout${added.length === 1 ? "" : "s"} added. Ones you already had were left as they were.`, buttons: [{ label: "Done", fn: () => {} }] };
      } catch (e) {
        ui.sheet = { title: "Couldn't restore", text: "That file isn't a HIIT backup. Choose a file named hiit-backup with a date.", buttons: [{ label: "OK", fn: () => {} }] };
      }
      render();
    };
    input.click();
  },
};
function syncInputs() {
  root.querySelectorAll(".my-input").forEach((inp) => { D.custom.moves[Number(inp.dataset.i)] = inp.value; });
  save();
}
// typing updates the saved list without redrawing, so the keyboard stays up
root.addEventListener("input", (e) => {
  if (!e.target.classList.contains("my-input")) return;
  D.custom.moves[Number(e.target.dataset.i)] = e.target.value;
  save();
});
root.addEventListener("change", (e) => { if (e.target.classList.contains("my-input")) { const y = scrollY; render(); scrollTo(0, y); } });
root.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.classList.contains("my-input")) e.target.blur(); });
root.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (!b || !actions[b.dataset.act]) return;
  actions[b.dataset.act](b, e);
});

/* ---------- player ---------- */
let P = null;
const elapsed = (a, now = Date.now()) => ((now - a.startedAt - a.pausedMs - (a.pausedAt ? now - a.pausedAt : 0)) * SPEED) / 1000 + a.skip;

function startWorkout(plan) {
  unlockAudio();
  D.active = { plan, startedAt: Date.now(), pausedMs: 0, pausedAt: null, skip: 0, rounds: 0, half: false, lastMin: false };
  save();
  keepAwake();
  openPlayer(true);
}

function openPlayer(fresh) {
  ui.sheet = null;
  root.innerHTML = `<div class="player" data-kind="prep">
    <div class="bar"></div>
    <div class="p-top"><button data-pact="end">End</button><span class="left num"></span></div>
    <div class="p-head"><div class="phase" aria-live="polite"></div><div class="p-sub"></div></div>
    <div class="p-mid"><div><div class="exname"></div><p class="cue"></p></div><div class="p-fig"></div></div>
    <div class="p-right"><div class="clock num" role="timer" aria-label="Seconds left"></div><div class="next"></div><div class="paused-note"></div></div>
    <div class="controls"><button class="main" data-pact="pause">Pause</button><button data-pact="skip">Skip</button></div>
  </div><div class="sheet-slot"></div>`;
  const q = (s) => root.querySelector(s);
  const fig = figureSVG(null);
  q(".p-fig").appendChild(fig.svg);
  P = { fig, idx: -1, ceil: -1, total: planSeconds(D.active.plan), raf: 0, fresh,
    el: { player: q(".player"), bar: q(".bar"), left: q(".left"), phase: q(".phase"), sub: q(".p-sub"), name: q(".exname"), cue: q(".cue"), figBox: q(".p-fig"), clock: q(".clock"), next: q(".next"), mid: q(".p-mid"), paused: q(".paused-note"), pause: q('[data-pact="pause"]'), skip: q('[data-pact="skip"]') } };
  root.querySelector(".player").addEventListener("click", playerClick);
  loop();
}

function upcoming(plan, i) {
  for (let k = i + 1; k < plan.steps.length; k++) {
    const s = plan.steps[k];
    if (s.ex) { const e = exercise(s.ex); return s.name ? { ...e, name: s.name } : e; }
    if (s.list) return exercise(s.list[0].ex);
    if (s.name) return { name: s.name, cue: "", poses: null };
  }
  return null;
}

function stepText(plan, L) {
  const s = L.step, nx = upcoming(plan, L.i);
  let ex = s.ex ? exercise(s.ex) : null;
  if (s.name) ex = ex ? { ...ex, name: s.name } : { name: s.name, cue: "", poses: null };
  const generated = plan.source.type === "generated";
  const t = { kind: s.kind, phase: "", sub: "", name: "", cue: "", fig: null, next: "", say: "" };
  const firstOf = (k) => !plan.steps[L.i - 1] || plan.steps[L.i - 1].kind !== k;
  if (s.kind === "prep") {
    Object.assign(t, { phase: "Get ready", sub: nx ? "First up" : "", name: nx ? nx.name : "", cue: nx ? nx.cue : "", fig: nx, say: nx ? `Get ready. First up, ${nx.name}.` : "Get ready." });
  } else if (s.kind === "rest") {
    const br = s.label === "Breather" || s.label === "Round rest";
    Object.assign(t, { phase: br ? s.label : "Rest", sub: nx ? "Next up" : "", name: nx ? nx.name : "", cue: nx ? nx.cue : "", fig: nx, say: br ? `${s.label}.${nx ? ` Next, ${nx.name}.` : ""}` : nx ? `Rest. Next, ${nx.name}.` : "Rest." });
  } else if (s.kind === "warm" || s.kind === "cool") {
    const label = s.kind === "warm" ? "Warm-up" : "Cool-down";
    Object.assign(t, { phase: label, name: ex.name, cue: ex.cue, fig: ex, next: nx ? `Next: ${nx.name}` : "", say: firstOf(s.kind) ? `${label}. ${ex.name}.` : ex.name });
  } else if (s.kind === "work") {
    const works = plan.steps.filter((x) => x.kind === "work");
    const sub = s.rounds === 1 ? `Move ${works.indexOf(s) + 1} of ${works.length}` : s.rounds ? (generated ? `Circuit ${s.block}, round ${s.round} of ${s.rounds}` : `Round ${s.round} of ${s.rounds}`) : "";
    if (ex) Object.assign(t, { phase: "Work", sub, name: ex.name, cue: ex.cue, fig: ex, next: nx ? (nx.name === ex.name ? `Then: ${nx.name} again` : `Then: ${nx.name}`) : "Last one", say: s.rounds > 1 && s.round === s.rounds && plan.steps[L.i - 1] && plan.steps[L.i - 1].round !== s.round ? `Last round. ${ex.name}.` : ex.name });
    else Object.assign(t, { phase: "Work", sub, next: s.round === s.rounds ? "Last round" : "", say: s.round === s.rounds ? "Last round. Work." : "Work." });
  } else if (s.kind === "emom") {
    Object.assign(t, { phase: `Minute ${s.round}`, sub: `of ${s.rounds}. Do the reps, rest until the minute is up.`, name: `${s.reps} ${ex.name.toLowerCase()}`, cue: ex.cue, fig: ex, next: nx ? `Next minute: ${nx.name}` : "Last minute", say: `Minute ${s.round}. ${s.reps} ${ex.name}.` });
  } else if (s.kind === "amrap") {
    Object.assign(t, { phase: "AMRAP", sub: "As many rounds as you can", say: "Go. As many rounds as you can." });
  }
  return t;
}

function renderStep(L) {
  const plan = D.active.plan, t = stepText(plan, L), e = P.el;
  e.player.dataset.kind = t.kind;
  e.phase.textContent = t.phase;
  e.sub.textContent = t.sub;
  if (t.kind === "amrap") {
    const s = L.step;
    e.mid.innerHTML = `<ul class="amrap-list">${s.list.map((m) => `<li><b class="num">${m.reps}</b> ${esc(exercise(m.ex).name)}</li>`).join("")}</ul>
      <div class="rounds"><div><span class="count num">${D.active.rounds}</span> <span>rounds</span></div><button data-pact="round">Add round</button></div>`;
    e.skip.textContent = "Finish";
  } else {
    e.name.textContent = t.name;
    e.cue.textContent = t.cue;
    const f = t.fig && t.fig.poses ? t.fig : null;
    setExercise(P.fig, f);
    e.figBox.style.display = f ? "" : "none";
    e.skip.textContent = "Skip";
  }
  e.next.textContent = t.next;
  return t;
}

function loop() {
  cancelAnimationFrame(P.raf);
  const a = D.active;
  if (!a) return;
  const plan = a.plan, t = elapsed(a), L = locate(plan, t);
  if (L.done) return finish(true);
  if (L.i !== P.idx) {
    const text = renderStep(L);
    beep(L.i === 0 ? 660 : 1320, 0.35, 0.45);
    say(text.say);
    P.idx = L.i;
    P.ceil = Math.ceil(L.left);
  }
  const c = Math.ceil(L.left - 1e-6);
  if (c !== P.ceil) {
    if (c <= 3 && c >= 1 && L.step.secs >= 5 && !a.pausedAt) beep(880, 0.12);
    P.ceil = c;
  }
  if (!a.half && t >= P.total / 2 && P.total > 300) { a.half = true; save(); setTimeout(() => say("Halfway."), 1600); }
  if (L.step.kind === "amrap" && !a.lastMin && L.left <= 60) { a.lastMin = true; save(); say("One minute left."); }
  P.el.clock.textContent = L.step.kind === "amrap" ? clock(c) : c;
  P.el.left.textContent = `${clock(P.total - t)} left`;
  P.el.bar.style.transform = `scaleX(${Math.min(1, t / P.total)})`;
  P.el.player.classList.toggle("paused", !!a.pausedAt);
  P.el.paused.textContent = a.pausedAt ? "Paused" : "";
  P.el.pause.textContent = a.pausedAt ? "Resume" : "Pause";
  tick(P.fig, performance.now());
  P.raf = requestAnimationFrame(loop);
}

function playerClick(e) {
  const b = e.target.closest("[data-pact]");
  if (!b) return;
  const a = D.active, now = Date.now();
  unlockAudio();
  if (b.dataset.pact === "pause") {
    if (a.pausedAt) { a.pausedMs += now - a.pausedAt; a.pausedAt = null; keepAwake(); }
    else { a.pausedAt = now; if ("speechSynthesis" in window) speechSynthesis.cancel(); }
    save();
  } else if (b.dataset.pact === "skip") {
    const L = locate(a.plan, elapsed(a));
    a.skip += L.left;
    save();
  } else if (b.dataset.pact === "round") {
    a.rounds++;
    save();
    root.querySelector(".rounds .count").textContent = a.rounds;
    beep(1046, 0.1);
  } else if (b.dataset.pact === "end") {
    const done = Math.max(0, Math.min(elapsed(a), P.total) - a.skip - PREP);
    ui.sheet = { title: "End workout?", text: done >= 60 ? `You've done ${clock(done)}. It will be saved to your history.` : "You've done less than a minute, so it won't be saved.", buttons: [
      { label: done >= 60 ? "End and save" : "End workout", fn: () => finish(false) },
      { label: "Keep going", fn: () => {} },
    ] };
    root.querySelector(".sheet-slot").innerHTML = sheetView();
  }
}
function closeSheet() { const s = root.querySelector(".sheet-slot"); if (s) s.innerHTML = ""; }

function finish(completed, quiet = false) {
  const a = D.active;
  if (!a) return;
  if (P) cancelAnimationFrame(P.raf);
  const total = planSeconds(a.plan);
  const t = Math.min(a.pausedAt ? elapsed(a, a.pausedAt) : elapsed(a), total);
  // time actually spent training: skipped seconds don't count
  const secs = Math.round(Math.max(0, Math.min(t - a.skip, total) - PREP));
  const L = locate(a.plan, t);
  const passed = a.plan.steps.slice(0, completed ? a.plan.steps.length : L.i);
  const entry = {
    id: Math.random().toString(36).slice(2, 10) + Date.now().toString(36),
    at: new Date(a.startedAt).toISOString(),
    title: a.plan.title,
    secs,
    completed,
    intervals: passed.filter((s) => s.kind === "work" || s.kind === "emom").length,
    rounds: a.plan.steps.some((s) => s.kind === "amrap") ? a.rounds : null,
    source: a.plan.source,
  };
  const keep = completed || secs >= 60;
  if (keep) D.history.push(entry);
  D.active = null;
  save();
  releaseWake();
  P = null;
  if (!quiet) { beep(1320, 0.5); say(completed ? "Workout done. Great work." : keep ? "Workout saved." : ""); }
  ui.result = entry;
  ui.view = keep ? "done" : "home";
  render();
  scrollTo(0, 0);
}

/* ---------- start up ---------- */
if (D.active) {
  const t = elapsed(D.active);
  if (t >= planSeconds(D.active.plan)) finish(true, true);
  else { keepAwake(); openPlayer(false); }
} else render();

if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("./sw.js").catch(() => {});
