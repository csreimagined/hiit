import { buildGenerated, buildCustom, buildQuick, buildPreset, PRESETS, planSeconds, locate, rebuild, PREP } from "../js/engine.js";
import { EXERCISES, BY_ID } from "../js/exercises.js";
let fails = 0, checks = 0;
const ok = (c, msg) => { checks++; if (!c) { fails++; console.log("FAIL", msg); } };
const kits = [[], ["db"], ["kb"], ["db", "kb"]];
const levels = ["easy", "medium", "hard"];
const checkPlan = (p, label, kit) => {
  ok(p.steps.length > 0, label + " empty");
  for (const s of p.steps) {
    ok(s.secs > 0, label + " zero-length step");
    if (s.ex) ok(BY_ID[s.ex], label + " unknown move " + s.ex);
    const ids = s.list ? s.list.map(x => x.ex) : s.ex ? [s.ex] : [];
    for (const id of ids) { const e = BY_ID[id]; if (e && !e.role) ok(e.kit === "bw" || kit.includes(e.kit), `${label} uses ${e.kit} move ${id} with kit [${kit}]`); }
  }
  const works = p.steps.filter(s => s.kind === "work" || s.kind === "emom");
  for (let i = 1; i < works.length; i++) if (p.source.id !== "tabata") ok(works[i].ex === undefined || works[i].ex !== works[i-1].ex, `${label} back-to-back ${works[i].ex}`);
};
for (const minutes of [10, 15, 20, 30, 45]) for (const level of levels) for (const kit of kits) for (let seed = 1; seed <= 40; seed++) {
  const p = buildGenerated({ minutes, level, kit, seed });
  const label = `gen ${minutes}m ${level} [${kit}] #${seed}`;
  ok(planSeconds(p) === minutes * 60 + PREP, `${label} total ${planSeconds(p)}`);
  checkPlan(p, label, kit);
  if (level === "easy") for (const s of p.steps) if (s.ex && !BY_ID[s.ex].role) ok(BY_ID[s.ex].impact !== "high", label + " high impact on easy");
}
for (const pr of PRESETS) for (const level of levels) for (const kit of kits) for (let seed = 1; seed <= 40; seed++) {
  const p = buildPreset(pr.id, { level, kit, seed });
  checkPlan(p, `preset ${pr.id} ${level} [${kit}] #${seed}`, kit);
  if (pr.id === "amrap" || pr.id === "emom") for (const s of p.steps) for (const x of (s.list || (s.ex ? [s] : []))) ok(!BY_ID[x.ex].hold && x.reps > 0, "reps missing " + x.ex);
}
const c = buildCustom({ moves: ["Push-ups", "my thing", " ", "Plank twists"], work: 60, rest: 10, rounds: 3, roundRest: 30 });
ok(planSeconds(c) === PREP + 9 * 60 + 6 * 10 + 2 * 30, "custom total " + planSeconds(c));
ok(c.steps[1].ex === "push-ups" && c.steps[3].name === "my thing" && !c.steps[3].ex, "custom names and matching");
ok(c.steps[c.steps.length - 1].kind === "work", "custom ends on work");
const c0 = buildCustom({ moves: ["A", "B"], work: 60, rest: 10, rounds: 2, roundRest: 0 });
ok(planSeconds(c0) === PREP + 4 * 60 + 3 * 10, "custom no round rest");
const mr = buildPreset("morning", { level: "easy", kit: [] });
ok(mr.steps.filter(s => s.kind === "work").every(s => s.ex && BY_ID[s.ex].role === "routine"), "morning moves all have demos");
ok(planSeconds(mr) === PREP + 9 * 60 + 8 * 10 && mr.steps.filter(s => s.kind === "rest").length === 8, "morning routine is 9 x 60s with 10s rests");
const q = buildQuick({ work: 40, rest: 20, rounds: 8 });
ok(planSeconds(q) === PREP + 8 * 40 + 7 * 20, "quick total");
const L = locate(q, 0); ok(L.i === 0 && L.left === PREP, "locate start");
ok(locate(q, 10).step.kind === "work", "locate first work");
ok(locate(q, planSeconds(q)).done, "locate end");
ok(rebuild(buildPreset("ladder", { level: "hard", kit: [], seed: 3 }), 4).steps.length > 0, "rebuild");
for (const e of EXERCISES) { ok(e.poses.length >= 2, e.id + " poses"); if (!e.role) ok(e.hold || (e.reps && e.reps.length === 3), e.id + " reps"); }
const sample = buildGenerated({ minutes: 20, level: "medium", kit: ["kb"], seed: 7 });
console.log(sample.title, planSeconds(sample) + "s");
console.log(sample.steps.filter(s => s.kind === "work").map(s => BY_ID[s.ex].name).join(", "));
console.log(`${checks} checks, ${fails} failures`);
process.exit(fails ? 1 : 0);
