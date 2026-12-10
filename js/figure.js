// Draws an exercise as a looping stick figure. One shared figure, poses come from exercises.js.
const NS = "http://www.w3.org/2000/svg";
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

const el = (name, attrs = {}, parent) => {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
};
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export function figureSVG(ex, { animate = true, className = "" } = {}) {
  const svg = el("svg", { viewBox: "0 0 100 100", class: "figure " + className, "aria-hidden": "true" });
  el("line", { x1: 4, y1: 93.5, x2: 96, y2: 93.5, class: "fig-ground" }, svg);
  const far = el("g", { class: ex && ex.view === "front" ? "fig-limb" : "fig-limb fig-far" }, svg);
  const near = el("g", { class: "fig-limb" }, svg);
  const parts = {
    farArm: el("polyline", {}, far),
    farLeg: el("polyline", {}, far),
    torso: el("line", {}, near),
    nearLeg: el("polyline", {}, near),
    nearArm: el("polyline", {}, near),
    head: el("circle", { r: 6.2, class: "fig-head" }, near),
    gear: el("g", { class: "fig-gear" }, svg),
  };
  const fig = { svg, parts, ex: null, t0: performance.now(), animate };
  setExercise(fig, ex);
  return fig;
}

export function setExercise(fig, ex) {
  if (fig.ex === ex) return;
  fig.ex = ex;
  fig.t0 = performance.now();
  fig.svg.style.visibility = ex ? "visible" : "hidden";
  const farG = fig.parts.farArm.parentNode;
  farG.setAttribute("class", ex && ex.view === "front" ? "fig-limb" : "fig-limb fig-far");
  // still thumbnails show the most telling pose, which is usually the second
  draw(fig, ex ? ex.poses[fig.animate ? 0 : Math.min(1, ex.poses.length - 1)] : null);
}

function pts(...p) {
  return p.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ");
}

function draw(fig, pose) {
  if (!pose) return;
  const { parts } = fig;
  parts.farArm.setAttribute("points", pts(pose.n, pose.le, pose.lw));
  parts.farLeg.setAttribute("points", pts(pose.p, pose.lk, pose.la));
  parts.nearArm.setAttribute("points", pts(pose.n, pose.re, pose.rw));
  parts.nearLeg.setAttribute("points", pts(pose.p, pose.rk, pose.ra));
  parts.torso.setAttribute("x1", pose.n[0]); parts.torso.setAttribute("y1", pose.n[1]);
  parts.torso.setAttribute("x2", pose.p[0]); parts.torso.setAttribute("y2", pose.p[1]);
  // head sits on the line from hips through shoulders
  const dx = pose.n[0] - pose.p[0], dy = pose.n[1] - pose.p[1], len = Math.hypot(dx, dy) || 1;
  const hx = pose.h ? pose.h[0] : pose.n[0] + (dx / len) * 9, hy = pose.h ? pose.h[1] : pose.n[1] + (dy / len) * 9;
  parts.head.setAttribute("cx", hx.toFixed(1)); parts.head.setAttribute("cy", hy.toFixed(1));
  drawGear(fig, pose);
}

function drawGear(fig, pose) {
  const g = fig.parts.gear, kind = fig.ex && fig.ex.equip;
  g.replaceChildren();
  if (!kind) return;
  const bell = (w) => {
    const [x, y] = w;
    el("rect", { x: x - 4.5, y: y - 1.6, width: 9, height: 3.2, rx: 1.6 }, g);
  };
  if (kind === "db") { bell(pose.lw); bell(pose.rw); }
  else if (kind === "db1") bell(pose.rw);
  else if (kind === "kb") {
    const [x, y] = pose.rw;
    el("circle", { cx: x, cy: y + 5.5, r: 4.2 }, g);
  }
}

export function tick(fig, now) {
  const ex = fig.ex;
  if (!ex || !fig.animate) return;
  const n = ex.poses.length;
  const span = ex.tempo;
  const t = (now - fig.t0) / span;
  const i = Math.floor(t) % n;
  const j = (i + 1) % n;
  if (reduce.matches) { draw(fig, ex.poses[Math.floor(t / 2) % n]); return; }
  const f = t - Math.floor(t);
  // hold each pose briefly so the shape reads, then move
  const m = f < 0.18 ? 0 : ease((f - 0.18) / 0.82);
  const a = ex.poses[i], b = ex.poses[j], pose = {};
  for (const k in a) pose[k] = lerp(a[k], b[k] || a[k], m);
  draw(fig, pose);
}
