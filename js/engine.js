// Workout engine: every mode is compiled into one flat list of timed steps.
// Step: { kind, secs, ex?, next?, reps?, round?, rounds?, label?, list? }
// kinds: prep, warm, work, rest, cool, emom, amrap
import { EXERCISES, BY_ID } from "./exercises.js";

export const LEVELS = {
  easy: { n: 1, work: 30, rest: 30, label: "Easy" },
  medium: { n: 2, work: 40, rest: 20, label: "Medium" },
  hard: { n: 3, work: 45, rest: 15, label: "Hard" },
};
export const PREP = 10;

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pickOne = (arr, r) => arr[Math.floor(r() * arr.length)];
const shuffle = (arr, r) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export function pool({ level, kit = [] }) {
  const L = LEVELS[level].n;
  return EXERCISES.filter(
    (e) =>
      !e.role &&
      (e.kit === "bw" || kit.includes(e.kit)) &&
      e.level <= L &&
      !(L === 1 && e.impact === "high")
  );
}

// Picks one move for a slot type, preferring weights when the user has them,
// and avoiding anything in `avoid` while there is still a choice.
function pickFor(type, P, r, avoid, { weighted = false, noHolds = false } = {}) {
  const ok = (e) => !avoid.has(e.id) && !(noHolds && e.hold);
  const typeMatch = (e) =>
    type === "any" ? true : type === "upper" ? e.type === "upper" || e.type === "full" : e.type === type;
  let cands = P.filter((e) => typeMatch(e) && ok(e));
  if (weighted) {
    const w = cands.filter((e) => e.kit !== "bw");
    if (w.length && r() < 0.65) cands = w;
  }
  if (!cands.length) cands = P.filter(ok);
  if (!cands.length) cands = P.filter((e) => !(noHolds && e.hold));
  return pickOne(cands, r);
}

const warmMoves = () => EXERCISES.filter((e) => e.role === "warm");
const coolMoves = () => EXERCISES.filter((e) => e.role === "cool");

function sequence(kind, secsTotal, each, moves) {
  const out = [];
  let i = 0;
  for (let t = 0; t < secsTotal; t += each) out.push({ kind, secs: Math.min(each, secsTotal - t), ex: moves[i++ % moves.length].id });
  return out;
}

function withPrep(steps) {
  const first = steps.find((s) => s.ex || s.list);
  return [{ kind: "prep", secs: PREP, next: first ? first.ex || first.list[0].ex : undefined }, ...steps];
}

// Fills in `next` on rests so the screen can show what is coming.
function linkNext(steps) {
  for (let i = 0; i < steps.length; i++) {
    if (steps[i].kind === "rest" || steps[i].kind === "prep") {
      const n = steps.slice(i + 1).find((s) => s.ex || s.list || s.name);
      if (n) steps[i].next = n.ex || (n.list ? n.list[0].ex : undefined);
    }
  }
  return steps;
}

export function buildGenerated({ minutes, level, kit = [], seed = Date.now() }) {
  const r = rng(seed);
  const lv = LEVELS[level];
  const P = pool({ level, kit });
  const weighted = kit.length > 0;
  const warmSecs = minutes >= 20 ? 180 : 120;
  const coolSecs = minutes >= 20 ? 120 : 60;
  const intervals = Math.round((minutes * 60 - warmSecs - coolSecs) / 60);

  const steps = [];
  steps.push(...sequence("warm", warmSecs, 30, shuffle(warmMoves(), r)));

  const slots = ["cardio", "lower", "upper", "core"];
  let left = intervals;
  let used = new Set();
  let last = null;
  let circuit = 0;
  while (left > 0) {
    if (circuit > 0) {
      steps.push({ kind: "rest", secs: 60, label: "Breather" });
      left--;
      if (left <= 0) break;
    }
    const len = Math.min(8, left);
    const count = Math.min(4, len);
    const moves = [];
    const avoid = new Set([...used, ...(last ? [last] : [])]);
    for (const slot of shuffle(slots, r).slice(0, count)) {
      const m = pickFor(slot, P, r, avoid, { weighted });
      if (last && m.id === last && P.length > 1) { avoid.add(m.id); moves.push(pickFor(slot, P, r, avoid, { weighted })); }
      else moves.push(m);
      avoid.add(moves[moves.length - 1].id);
    }
    const rounds = Math.ceil(len / moves.length);
    for (let i = 0; i < len; i++) {
      const ex = moves[i % moves.length];
      steps.push({ kind: "work", secs: lv.work, ex: ex.id, round: Math.floor(i / moves.length) + 1, rounds, block: circuit + 1 });
      steps.push({ kind: "rest", secs: lv.rest });
    }
    last = moves[(len - 1) % moves.length].id;
    used = new Set(moves.map((m) => m.id));
    if (used.size + 4 > P.length) used = new Set();
    left -= len;
    circuit++;
  }
  steps.push(...sequence("cool", coolSecs, 30, shuffle(coolMoves(), r)));

  return {
    title: `${minutes} minute ${lv.label.toLowerCase()} workout`,
    source: { type: "generated", minutes, level, kit },
    steps: linkNext(withPrep(steps)),
  };
}

export function buildQuick({ work, rest, rounds }) {
  const steps = [];
  for (let i = 1; i <= rounds; i++) {
    steps.push({ kind: "work", secs: work, round: i, rounds });
    if (i < rounds && rest > 0) steps.push({ kind: "rest", secs: rest });
  }
  return {
    title: `${work}s on, ${rest}s off, ${rounds} rounds`,
    source: { type: "quick", work, rest, rounds },
    steps: [{ kind: "prep", secs: PREP }, ...steps],
  };
}

// Your own workout: named moves, fixed work and rest, repeated for a number of rounds.
// A name that matches a library move also gets its demo.
export function buildCustom({ moves, work, rest, rounds, roundRest = 0 }) {
  const names = moves.map((m) => m.trim()).filter(Boolean);
  const steps = [];
  for (let r = 1; r <= rounds; r++) {
    names.forEach((name, i) => {
      const match = EXERCISES.find((e) => (!e.role || e.role === "routine") && e.name.toLowerCase() === name.toLowerCase());
      steps.push({ kind: "work", secs: work, name, ex: match ? match.id : undefined, round: r, rounds });
      const lastInRound = i === names.length - 1;
      if (lastInRound && r === rounds) return;
      if (lastInRound && roundRest > 0) steps.push({ kind: "rest", secs: roundRest, label: "Round rest" });
      else if (rest > 0) steps.push({ kind: "rest", secs: rest });
    });
  }
  return { title: "My workout", source: { type: "custom" }, steps: linkNext([{ kind: "prep", secs: PREP }, ...steps]) };
}

export const PRESETS = [
  { id: "morning", name: "Morning routine", blurb: "Nine mobility moves, 60 seconds each with a 10-second break between. A gentle start to the day." },
  { id: "tabata", name: "Tabata", blurb: "8 rounds of 20 seconds flat out, 10 seconds rest. One move." },
  { id: "tabata4", name: "Tabata x4", blurb: "Warm-up, four Tabata blocks with a minute between, cool-down." },
  { id: "emom", name: "EMOM 12", blurb: "Every minute on the minute: do the reps, rest until the next minute." },
  { id: "amrap", name: "AMRAP 15", blurb: "As many rounds as possible of four moves in 15 minutes." },
  { id: "ladder", name: "Ladder", blurb: "Work climbs 20, 30, 40, 50 seconds and back down. Twice." },
  { id: "4020", name: "40/20 circuit", blurb: "Five moves, four rounds, 40 seconds on and 20 off." },
];

export const MORNING = ["Lymphatic hops", "Body waves", "Trunk twists", "Arm waves", "Dead arms", "Golf swings", "Marches", "Ballet squats", "Horseback stance"];

export function buildPreset(id, { level, kit = [], seed = Date.now() }) {
  if (id === "morning") {
    const plan = buildCustom({ moves: MORNING, work: 60, rest: 10, rounds: 1 });
    return { ...plan, title: "Morning routine", source: { type: "preset", id, level, kit } };
  }
  const r = rng(seed);
  const P = pool({ level, kit });
  const weighted = kit.length > 0;
  const L = LEVELS[level];
  const reps = (e) => e.reps[L.n - 1];
  const steps = [];
  let title = PRESETS.find((p) => p.id === id).name;

  const tabataBlock = (a, b) => {
    for (let i = 1; i <= 8; i++) {
      steps.push({ kind: "work", secs: 20, ex: (i % 2 ? a : b).id, round: i, rounds: 8 });
      if (i < 8) steps.push({ kind: "rest", secs: 10 });
    }
  };

  if (id === "tabata") {
    const m = pickFor("cardio", P, r, new Set(), { noHolds: true });
    tabataBlock(m, m);
  } else if (id === "tabata4") {
    steps.push(...sequence("warm", 120, 30, shuffle(warmMoves(), r)));
    const pairs = [["cardio", "lower"], ["upper", "core"], ["cardio", "lower"], ["upper", "core"]];
    const avoid = new Set();
    pairs.forEach(([x, y], i) => {
      if (i) steps.push({ kind: "rest", secs: 60, label: "Breather" });
      const a = pickFor(x, P, r, avoid, { weighted, noHolds: true }); avoid.add(a.id);
      const b = pickFor(y, P, r, avoid, { weighted, noHolds: true }); avoid.add(b.id);
      tabataBlock(a, b);
    });
    steps.push(...sequence("cool", 60, 30, shuffle(coolMoves(), r)));
  } else if (id === "emom") {
    const avoid = new Set();
    const moves = ["lower", "upper", "cardio"].map((t) => { const m = pickFor(t, P, r, avoid, { weighted, noHolds: true }); avoid.add(m.id); return m; });
    for (let i = 0; i < 12; i++) {
      const m = moves[i % 3];
      steps.push({ kind: "emom", secs: 60, ex: m.id, reps: reps(m), round: i + 1, rounds: 12 });
    }
  } else if (id === "amrap") {
    const avoid = new Set();
    const list = ["lower", "upper", "core", "cardio"].map((t) => { const m = pickFor(t, P, r, avoid, { weighted, noHolds: true }); avoid.add(m.id); return { ex: m.id, reps: reps(m) }; });
    steps.push({ kind: "amrap", secs: 900, list });
  } else if (id === "ladder") {
    const avoid = new Set();
    const moves = ["cardio", "lower", "upper", "core"].map((t) => { const m = pickFor(t, P, r, avoid, { weighted }); avoid.add(m.id); return m; });
    const ladder = [20, 30, 40, 50, 40, 30, 20];
    let k = 0;
    for (let set = 0; set < 2; set++) {
      if (set) steps.push({ kind: "rest", secs: 60, label: "Breather" });
      ladder.forEach((w, i) => {
        steps.push({ kind: "work", secs: w, ex: moves[k++ % moves.length].id, round: i + 1, rounds: ladder.length });
        if (i < ladder.length - 1) steps.push({ kind: "rest", secs: 20 });
      });
    }
  } else if (id === "4020") {
    const avoid = new Set();
    const moves = ["cardio", "lower", "upper", "core", "any"].map((t) => { const m = pickFor(t, P, r, avoid, { weighted }); avoid.add(m.id); return m; });
    for (let round = 1; round <= 4; round++) {
      moves.forEach((m, i) => {
        steps.push({ kind: "work", secs: 40, ex: m.id, round, rounds: 4 });
        if (!(round === 4 && i === moves.length - 1)) steps.push({ kind: "rest", secs: 20 });
      });
    }
  }
  return { title, source: { type: "preset", id, level, kit }, steps: linkNext(withPrep(steps)) };
}

export const planSeconds = (plan) => plan.steps.reduce((a, s) => a + s.secs, 0);

// Rebuilds a plan with a new seed (used by Shuffle).
export function rebuild(plan, seed) {
  const s = plan.source;
  if (s.type === "generated") return buildGenerated({ ...s, seed });
  if (s.type === "preset") return buildPreset(s.id, { ...s, seed });
  return plan;
}

// Where are we at elapsed seconds t? Returns step index, time left in step, and so on.
export function locate(plan, t) {
  let acc = 0;
  for (let i = 0; i < plan.steps.length; i++) {
    const s = plan.steps[i];
    if (t < acc + s.secs) return { i, step: s, left: acc + s.secs - t, start: acc };
    acc += s.secs;
  }
  return { i: plan.steps.length, step: null, left: 0, start: acc, done: true };
}

export const exercise = (id) => BY_ID[id];
