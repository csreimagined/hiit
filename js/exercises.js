// Exercise library and stick-figure poses for the demos.
// Poses use a 100 x 100 box, ground at y = 91. Side-view figures face right.
// Joints: h head, n shoulders, p hips, le/lw far elbow and wrist, re/rw near elbow and wrist,
// lk/la far knee and ankle, rk/ra near knee and ankle. Far limbs are drawn dimmer.

const S = (o) => o;
const with_ = (base, over) => ({ ...base, ...over });
const mirror = (pose) => {
  const m = {};
  const swap = { le: "re", lw: "rw", re: "le", rw: "lw", lk: "rk", la: "ra", rk: "lk", ra: "la" };
  for (const k in pose) m[swap[k] || k] = [100 - pose[k][0], pose[k][1]];
  return m;
};

/* ---------- front view ---------- */
const standF = S({ h: [50, 17], n: [50, 27], p: [50, 53], le: [43, 40], lw: [41, 52], re: [57, 40], rw: [59, 52], lk: [46, 72], la: [45, 91], rk: [54, 72], ra: [55, 91] });
const starF = S({ h: [50, 15], n: [50, 25], p: [50, 51], le: [39, 16], lw: [33, 6], re: [61, 16], rw: [67, 6], lk: [42, 71], la: [34, 90], rk: [58, 71], ra: [66, 90] });
const stepJackF = with_(standF, { le: [40, 22], lw: [35, 11], re: [60, 22], rw: [65, 11], rk: [58, 72], ra: [65, 91] });
const armsTF = with_(standF, { le: [39, 27], lw: [27, 27], re: [61, 27], rw: [73, 27] });
const armsHighF = with_(standF, { le: [41, 18], lw: [34, 10], re: [59, 18], rw: [66, 10] });
const skaterA = S({ h: [64, 32], n: [61, 41], p: [56, 62], le: [52, 52], lw: [58, 62], re: [68, 48], rw: [74, 40], lk: [46, 78], la: [36, 90], rk: [62, 76], ra: [64, 91] });
const skaterB = mirror(skaterA);

/* ---------- side view ---------- */
const stand = S({ h: [50, 17], n: [50, 27], p: [50, 53], le: [50, 40], lw: [51, 52], re: [50, 40], rw: [51, 52], lk: [50, 72], la: [50, 91], rk: [50, 72], ra: [50, 91] });
const squat = S({ h: [44, 36], n: [46, 45], p: [36, 64], le: [57, 46], lw: [68, 45], re: [57, 46], rw: [68, 45], lk: [56, 70], la: [50, 91], rk: [56, 70], ra: [50, 91] });
const squatReach = with_(stand, { le: [51, 15], lw: [52, 4], re: [51, 15], rw: [52, 4] });
const jumpTop = S({ h: [50, 8], n: [50, 18], p: [50, 44], le: [45, 30], lw: [40, 40], re: [45, 30], rw: [40, 40], lk: [51, 63], la: [49, 82], rk: [51, 63], ra: [49, 82] });
const tuckTop = with_(jumpTop, { lk: [64, 44], la: [56, 62], rk: [64, 44], ra: [56, 62], le: [58, 30], lw: [64, 40], re: [58, 30], rw: [64, 40] });
const lunge = S({ h: [48, 30], n: [48, 40], p: [48, 64], le: [47, 52], lw: [49, 63], re: [47, 52], rw: [49, 63], lk: [40, 84], la: [26, 90], rk: [64, 72], ra: [64, 91] });
const lungeStand = with_(stand, { lk: [48, 72], la: [44, 91], rk: [53, 72], ra: [56, 91] });
const hinge = S({ h: [66, 40], n: [60, 44], p: [40, 52], le: [59, 58], lw: [59, 72], re: [59, 58], rw: [59, 72], lk: [46, 72], la: [44, 91], rk: [46, 72], ra: [44, 91] });
const armsFwd = with_(stand, { le: [62, 28], lw: [74, 28], re: [62, 28], rw: [74, 28] });
const pressUp = with_(stand, { le: [51, 15], lw: [52, 3], re: [51, 15], rw: [52, 3] });
const rackStand = with_(stand, { le: [55, 38], lw: [55, 28], re: [55, 38], rw: [55, 28] });
const rackSquat = with_(squat, { le: [52, 55], lw: [55, 44], re: [52, 55], rw: [55, 44] });
const gobletStand = with_(stand, { le: [55, 40], lw: [56, 33], re: [55, 40], rw: [56, 33] });
const gobletSquat = with_(squat, { le: [52, 55], lw: [55, 47], re: [52, 55], rw: [55, 47] });
const lungeWeights = with_(lunge, { le: [48, 52], lw: [48, 65], re: [48, 52], rw: [48, 65] });
const lungeStandWeights = with_(lungeStand, { lw: [51, 53], rw: [51, 53] });
const plankHigh = S({ h: [80, 61], n: [73, 66], p: [46, 70], le: [73, 78], lw: [73, 91], re: [73, 78], rw: [73, 91], lk: [30, 79], la: [14, 89], rk: [30, 79], ra: [14, 89] });
const plankLow = S({ h: [82, 79], n: [74, 82], p: [46, 83], le: [62, 76], lw: [72, 91], re: [62, 76], rw: [72, 91], lk: [30, 86], la: [14, 90], rk: [30, 86], ra: [14, 90] });
const kneeHigh = with_(plankHigh, { lk: [32, 89], la: [18, 82], rk: [32, 89], ra: [18, 82] });
const kneeLow = with_(plankLow, { p: [46, 85], lk: [32, 90], la: [18, 84], rk: [32, 90], ra: [18, 84] });
const climberA = with_(plankHigh, { rk: [58, 78], ra: [50, 88] });
const climberB = with_(plankHigh, { lk: [58, 78], la: [50, 88] });
const tapA = with_(plankHigh, { re: [78, 74], rw: [74, 67] });
const tapB = with_(plankHigh, { le: [78, 74], lw: [74, 67] });
const rowA = with_(plankHigh, { re: [62, 62], rw: [70, 74] });
const rowB = with_(plankHigh, { le: [62, 62], lw: [70, 74] });
const crouch = S({ h: [66, 58], n: [60, 62], p: [40, 66], le: [64, 76], lw: [66, 91], re: [64, 76], rw: [66, 91], lk: [52, 72], la: [44, 91], rk: [52, 72], ra: [44, 91] });
const forearmPlank = S({ h: [78, 70], n: [72, 74], p: [46, 76], le: [72, 90], lw: [84, 90], re: [72, 90], rw: [84, 90], lk: [30, 82], la: [14, 89], rk: [30, 82], ra: [14, 89] });
const forearmPlank2 = with_(forearmPlank, { p: [46, 74], h: [78, 69] });
const bridgeDown = S({ h: [14, 85], n: [22, 86], p: [48, 87], le: [34, 90], lw: [44, 90], re: [34, 90], rw: [44, 90], lk: [62, 70], la: [70, 91], rk: [62, 70], ra: [70, 91] });
const bridgeUp = with_(bridgeDown, { p: [46, 71], lk: [64, 67], rk: [64, 67] });
const crunchDown = with_(bridgeDown, { le: [24, 79], lw: [12, 80], re: [24, 79], rw: [12, 80] });
const crunchUp = with_(bridgeDown, { h: [26, 70], n: [31, 77], le: [32, 66], lw: [22, 66], re: [32, 66], rw: [22, 66] });
const legsDown = with_(bridgeDown, { lk: [66, 88], la: [84, 89], rk: [66, 88], ra: [84, 89] });
const legsUp = with_(bridgeDown, { lk: [58, 70], la: [62, 52], rk: [58, 70], ra: [62, 52] });
const seatedV = S({ h: [36, 53], n: [40, 62], p: [48, 86], le: [50, 70], lw: [60, 74], re: [50, 70], rw: [60, 74], lk: [62, 70], la: [74, 78], rk: [62, 70], ra: [74, 78] });
const seatedV2 = with_(seatedV, { le: [46, 74], lw: [52, 84], re: [46, 74], rw: [52, 84] });
const highKneeA = with_(stand, { rk: [61, 60], ra: [58, 76], le: [55, 37], lw: [62, 30], re: [45, 39], rw: [41, 49] });
const highKneeB = with_(stand, { lk: [61, 60], la: [58, 76], re: [55, 37], rw: [62, 30], le: [45, 39], lw: [41, 49] });
const marchA = with_(stand, { rk: [58, 66], ra: [56, 84], le: [54, 39], lw: [58, 49], re: [46, 39], rw: [43, 49] });
const marchB = with_(stand, { lk: [58, 66], la: [56, 84], re: [54, 39], rw: [58, 49], le: [46, 39], lw: [43, 49] });
const kickA = with_(stand, { rk: [50, 72], ra: [36, 64], le: [55, 39], lw: [60, 47], re: [45, 39], rw: [41, 48] });
const kickB = with_(stand, { lk: [50, 72], la: [36, 64], re: [55, 39], rw: [60, 47], le: [45, 39], lw: [41, 48] });
const goodMorning = with_(hinge, { le: [62, 38], lw: [66, 46], re: [62, 38], rw: [66, 46] });
const handsHead = with_(stand, { le: [58, 22], lw: [52, 14], re: [58, 22], rw: [52, 14] });
const hamstring = S({ h: [64, 66], n: [58, 70], p: [40, 86], le: [68, 77], lw: [78, 84], re: [68, 77], rw: [78, 84], lk: [62, 87], la: [82, 88], rk: [62, 87], ra: [82, 88] });
const hamstring2 = with_(hamstring, { h: [68, 70], n: [61, 73], lw: [82, 85], rw: [82, 85] });
const quadStretch = S({ h: [50, 17], n: [50, 27], p: [50, 53], le: [60, 30], lw: [70, 32], re: [45, 44], rw: [40, 58], lk: [50, 72], la: [50, 91], rk: [50, 73], ra: [39, 60] });
const quadStretch2 = with_(quadStretch, { ra: [40, 58], rw: [41, 56] });
const childPose = S({ h: [70, 86], n: [62, 82], p: [36, 76], le: [74, 86], lw: [86, 90], re: [74, 86], rw: [86, 90], lk: [52, 89], la: [30, 90], rk: [52, 89], ra: [30, 90] });
const childPose2 = with_(childPose, { n: [61, 80], h: [69, 84], p: [37, 74] });
const cobra = S({ h: [76, 62], n: [70, 70], p: [46, 86], le: [70, 82], lw: [74, 90], re: [70, 82], rw: [74, 90], lk: [28, 88], la: [12, 89], rk: [28, 88], ra: [12, 89] });
const cobra2 = with_(cobra, { h: [74, 66], n: [69, 74], le: [68, 84] });
const chestOpen = with_(stand, { le: [42, 34], lw: [34, 40], re: [42, 34], rw: [34, 40] });
const chestOpen2 = with_(stand, { le: [40, 32], lw: [31, 37], re: [40, 32], rw: [31, 37], h: [49, 16] });


/* ---------- morning routine ---------- */
const shift = (pose, dx, dy) => { const o = {}; for (const k in pose) o[k] = [pose[k][0] + dx, pose[k][1] + dy]; return o; };
const hopDip = with_(standF, { p: [50, 56], n: [50, 30], h: [50, 20], lk: [44, 74], rk: [56, 74], le: [42, 43], lw: [41, 55], re: [58, 43], rw: [59, 55] });
const hopUp = shift(standF, 0, -7);
const waveA = S({ h: [57, 19], n: [56, 29], p: [44, 55], le: [62, 17], lw: [66, 5], re: [62, 17], rw: [66, 5], lk: [53, 73], la: [50, 91], rk: [53, 73], ra: [50, 91] });
const waveB = S({ h: [44, 19], n: [45, 29], p: [57, 53], le: [50, 16], lw: [54, 4], re: [50, 16], rw: [54, 4], lk: [52, 72], la: [50, 91], rk: [52, 72], ra: [50, 91] });
const wideF = with_(standF, { lk: [42, 72], la: [38, 91], rk: [58, 72], ra: [62, 91] });
const twistA = with_(wideF, { h: [52, 17], le: [55, 34], lw: [65, 38], re: [62, 35], rw: [71, 43] });
const twistB = mirror(twistA);
const armWaveA = with_(standF, { le: [39, 24], lw: [27, 31], re: [61, 24], rw: [73, 31] });
const armWaveB = with_(standF, { le: [39, 31], lw: [27, 24], re: [61, 31], rw: [73, 24] });
const deadFwd = with_(stand, { le: [56, 39], lw: [66, 47], re: [56, 39], rw: [66, 47] });
const deadBack = with_(stand, { p: [50, 55], n: [50, 29], h: [50, 19], lk: [53, 73], rk: [53, 73], le: [45, 40], lw: [36, 47], re: [45, 40], rw: [36, 47] });
const golfLow = with_(wideF, { h: [48, 18], le: [44, 41], lw: [38, 55], re: [47, 42], rw: [39, 56] });
const golfHigh = with_(wideF, { h: [51, 17], le: [59, 21], lw: [66, 12], re: [58, 23], rw: [65, 13] });
const plieUp = with_(wideF, { le: [40, 38], lw: [33, 47], re: [60, 38], rw: [67, 47] });
const plieDown = S({ h: [50, 27], n: [50, 37], p: [50, 62], le: [39, 36], lw: [28, 34], re: [61, 36], rw: [72, 34], lk: [36, 74], la: [38, 91], rk: [64, 74], ra: [62, 91] });
const horse = S({ h: [50, 30], n: [50, 40], p: [50, 66], le: [41, 52], lw: [37, 64], re: [59, 52], rw: [63, 64], lk: [32, 70], la: [32, 91], rk: [68, 70], ra: [68, 91] });
const horse2 = with_(horse, { h: [50, 28], n: [50, 38], le: [41, 50], re: [59, 50] });

// kit: bw bodyweight, db dumbbells, kb kettlebell. type: cardio, lower, upper, core, full.
// level: lowest level it suits (1 easy, 2 medium, 3 hard). reps: [easy, medium, hard] for EMOM and AMRAP.
// hold: true for timed holds, kept out of rep-based formats. sides: alternate sides each rep.
export const EXERCISES = [
  // warm-up
  { id: "march", name: "March on the spot", role: "warm", kit: "bw", view: "side", poses: [marchA, stand, marchB, stand], tempo: 210, cue: "Lift your knees to hip height and swing your arms." },
  { id: "arm-circles", name: "Arm circles", role: "warm", kit: "bw", view: "front", poses: [armsTF, armsHighF], tempo: 380, cue: "Arms out wide, draw small circles and let them grow." },
  { id: "step-jacks-warm", name: "Step jacks", role: "warm", kit: "bw", view: "front", poses: [standF, stepJackF, standF, mirror(stepJackF)], tempo: 420, cue: "Step one foot out as your arms rise, then switch." },
  { id: "good-mornings", name: "Good mornings", role: "warm", kit: "bw", view: "side", poses: [handsHead, goodMorning], tempo: 900, cue: "Soft knees, push your hips back, keep your back flat." },
  { id: "squat-reach", name: "Squat to reach", role: "warm", kit: "bw", view: "side", poses: [squat, squatReach], tempo: 900, cue: "Sit back into a squat, then stand tall and reach up." },

  // bodyweight
  { id: "jumping-jacks", name: "Jumping jacks", kit: "bw", type: "cardio", level: 1, impact: "high", view: "front", poses: [standF, starF], tempo: 330, reps: [20, 30, 40], cue: "Land softly on the balls of your feet." },
  { id: "step-jacks", name: "Step jacks", kit: "bw", type: "cardio", level: 1, impact: "low", view: "front", poses: [standF, stepJackF, standF, mirror(stepJackF)], tempo: 380, reps: [16, 24, 30], cue: "Step out and raise your arms, keep a quick rhythm." },
  { id: "high-knees", name: "High knees", kit: "bw", type: "cardio", level: 2, impact: "high", view: "side", poses: [highKneeA, stand, highKneeB, stand], tempo: 130, reps: [20, 30, 40], cue: "Drive your knees up fast, stay on your toes." },
  { id: "fast-march", name: "Fast march", kit: "bw", type: "cardio", level: 1, impact: "low", view: "side", poses: [marchA, stand, marchB, stand], tempo: 160, reps: [30, 40, 50], cue: "Pump your arms and bring each knee up high." },
  { id: "butt-kicks", name: "Butt kicks", kit: "bw", type: "cardio", level: 1, impact: "high", view: "side", poses: [kickA, stand, kickB, stand], tempo: 140, reps: [20, 30, 40], cue: "Flick your heels towards your glutes." },
  { id: "skaters", name: "Skaters", kit: "bw", type: "cardio", level: 2, impact: "high", view: "front", poses: [skaterA, skaterB], tempo: 520, reps: [12, 16, 20], sides: true, cue: "Leap side to side and land on one soft knee." },
  { id: "burpees", name: "Burpees", kit: "bw", type: "full", level: 2, impact: "high", view: "side", poses: [stand, crouch, plankHigh, crouch, jumpTop], tempo: 360, reps: [5, 8, 12], cue: "Hands down, jump back to a plank, jump in and up." },
  { id: "squat-thrusts", name: "Squat thrusts", kit: "bw", type: "full", level: 1, impact: "low", view: "side", poses: [crouch, plankHigh], tempo: 520, reps: [8, 12, 15], cue: "From a crouch, jump or step your feet back and in." },
  { id: "mountain-climbers", name: "Mountain climbers", kit: "bw", type: "core", level: 1, impact: "low", view: "side", poses: [climberA, climberB], tempo: 300, reps: [20, 30, 40], cue: "Hips level with your shoulders, drive the knees in." },
  { id: "squats", name: "Squats", kit: "bw", type: "lower", level: 1, impact: "low", view: "side", poses: [stand, squat], tempo: 750, reps: [12, 15, 20], cue: "Chest up, sit back, push through your heels." },
  { id: "jump-squats", name: "Jump squats", kit: "bw", type: "lower", level: 2, impact: "high", view: "side", poses: [squat, jumpTop], tempo: 480, reps: [8, 12, 15], cue: "Squat, explode up, land back into the squat." },
  { id: "tuck-jumps", name: "Tuck jumps", kit: "bw", type: "cardio", level: 3, impact: "high", view: "side", poses: [squat, tuckTop], tempo: 460, reps: [6, 8, 12], cue: "Jump and pull both knees towards your chest." },
  { id: "reverse-lunges", name: "Reverse lunges", kit: "bw", type: "lower", level: 1, impact: "low", view: "side", poses: [lungeStand, lunge], tempo: 800, reps: [10, 14, 18], sides: true, cue: "Step back, lower the back knee, alternate legs." },
  { id: "push-ups", name: "Push-ups", kit: "bw", type: "upper", level: 2, impact: "low", view: "side", poses: [plankHigh, plankLow], tempo: 750, reps: [6, 10, 15], cue: "Body in one line, lower your chest to the floor." },
  { id: "knee-push-ups", name: "Knee push-ups", kit: "bw", type: "upper", level: 1, impact: "low", view: "side", poses: [kneeHigh, kneeLow], tempo: 750, reps: [8, 12, 15], cue: "Knees down, hips forward, chest to the floor." },
  { id: "shoulder-taps", name: "Plank shoulder taps", kit: "bw", type: "upper", level: 1, impact: "low", view: "side", poses: [plankHigh, tapA, plankHigh, tapB], tempo: 420, reps: [16, 20, 30], sides: true, cue: "Feet wide, tap each shoulder without rocking your hips." },
  { id: "plank", name: "Forearm plank", kit: "bw", type: "core", level: 1, impact: "low", hold: true, view: "side", poses: [forearmPlank, forearmPlank2], tempo: 1400, cue: "Squeeze your glutes and keep a straight line." },
  { id: "glute-bridges", name: "Glute bridges", kit: "bw", type: "lower", level: 1, impact: "low", view: "side", poses: [bridgeDown, bridgeUp], tempo: 800, reps: [12, 16, 20], cue: "Drive through your heels, squeeze at the top." },
  { id: "crunches", name: "Crunches", kit: "bw", type: "core", level: 1, impact: "low", view: "side", poses: [crunchDown, crunchUp], tempo: 700, reps: [15, 20, 25], cue: "Lift your shoulders, keep your chin off your chest." },
  { id: "leg-raises", name: "Leg raises", kit: "bw", type: "core", level: 2, impact: "low", view: "side", poses: [legsDown, legsUp], tempo: 1000, reps: [8, 12, 15], cue: "Lower back pressed down, lower your legs slowly." },
  { id: "russian-twists", name: "Russian twists", kit: "bw", type: "core", level: 1, impact: "low", view: "side", poses: [seatedV, seatedV2], tempo: 520, reps: [16, 24, 30], sides: true, cue: "Lean back, turn your shoulders side to side." },

  // dumbbells
  { id: "db-thrusters", name: "Dumbbell thrusters", kit: "db", type: "full", level: 2, impact: "low", equip: "db", view: "side", poses: [rackSquat, rackStand, pressUp], tempo: 560, reps: [8, 10, 12], cue: "Squat with the weights at your shoulders, drive up and press." },
  { id: "db-squats", name: "Dumbbell goblet squats", kit: "db", type: "lower", level: 1, impact: "low", equip: "db1", view: "side", poses: [gobletStand, gobletSquat], tempo: 800, reps: [10, 12, 15], cue: "Hold one dumbbell at your chest, elbows inside the knees." },
  { id: "db-deadlifts", name: "Dumbbell deadlifts", kit: "db", type: "lower", level: 1, impact: "low", equip: "db", view: "side", poses: [stand, hinge], tempo: 850, reps: [10, 12, 15], cue: "Hinge at the hips, weights close to your legs." },
  { id: "db-lunges", name: "Dumbbell reverse lunges", kit: "db", type: "lower", level: 2, impact: "low", equip: "db", view: "side", poses: [lungeStandWeights, lungeWeights], tempo: 850, reps: [8, 12, 14], sides: true, cue: "Weights at your sides, step back and lower under control." },
  { id: "db-push-press", name: "Dumbbell push press", kit: "db", type: "upper", level: 1, impact: "low", equip: "db", view: "side", poses: [rackStand, pressUp], tempo: 650, reps: [8, 10, 12], cue: "Dip your knees slightly, then drive the weights overhead." },
  { id: "renegade-rows", name: "Renegade rows", kit: "db", type: "upper", level: 2, impact: "low", equip: "db", view: "side", poses: [plankHigh, rowA, plankHigh, rowB], tempo: 600, reps: [8, 10, 12], sides: true, cue: "Plank on the dumbbells, row one side at a time, hips still." },
  { id: "db-twists", name: "Weighted Russian twists", kit: "db", type: "core", level: 2, impact: "low", equip: "db1", view: "side", poses: [seatedV, seatedV2], tempo: 560, reps: [12, 16, 24], sides: true, cue: "Hold one dumbbell, turn your shoulders side to side." },

  // kettlebell
  { id: "kb-swings", name: "Kettlebell swings", kit: "kb", type: "full", level: 1, impact: "low", equip: "kb", view: "side", poses: [hinge, armsFwd], tempo: 520, reps: [12, 15, 20], cue: "Snap your hips forward; the bell floats to chest height." },
  { id: "kb-goblet-squats", name: "Kettlebell goblet squats", kit: "kb", type: "lower", level: 1, impact: "low", equip: "kb", view: "side", poses: [gobletStand, gobletSquat], tempo: 800, reps: [10, 12, 15], cue: "Hold the bell by the horns at your chest, sit deep." },
  { id: "kb-deadlifts", name: "Kettlebell deadlifts", kit: "kb", type: "lower", level: 1, impact: "low", equip: "kb", view: "side", poses: [stand, hinge], tempo: 850, reps: [10, 12, 15], cue: "Bell between your feet, hinge and stand tall." },
  { id: "kb-lunges", name: "Goblet reverse lunges", kit: "kb", type: "lower", level: 2, impact: "low", equip: "kb", view: "side", poses: [gobletStand, with_(lunge, { le: [52, 52], lw: [54, 46], re: [52, 52], rw: [54, 46] })], tempo: 850, reps: [8, 12, 14], sides: true, cue: "Bell at your chest, step back and lower, alternate legs." },
  { id: "kb-press", name: "Kettlebell push press", kit: "kb", type: "upper", level: 2, impact: "low", equip: "kb", view: "side", poses: [rackStand, pressUp], tempo: 650, reps: [6, 8, 10], sides: true, cue: "One arm at a time, dip and drive the bell overhead." },


  // morning routine (role "routine": never picked by the generator)
  { id: "lymphatic-hops", name: "Lymphatic hops", role: "routine", kit: "bw", view: "front", poses: [hopDip, hopUp], tempo: 280, cue: "Small, easy bounces on the balls of your feet. Knees soft, arms loose." },
  { id: "body-waves", name: "Body waves", role: "routine", kit: "bw", view: "side", poses: [waveA, waveB], tempo: 900, cue: "Arms overhead. Roll a wave down through chest and hips, then back up." },
  { id: "trunk-twists", name: "Trunk twists", role: "routine", kit: "bw", view: "front", poses: [twistA, twistB], tempo: 650, cue: "Feet wide. Turn your shoulders side to side and let your arms swing." },
  { id: "arm-waves", name: "Arm waves", role: "routine", kit: "bw", view: "front", poses: [armWaveA, armWaveB], tempo: 420, cue: "Arms out wide. Ripple them up and down like wings." },
  { id: "dead-arms", name: "Dead arms", role: "routine", kit: "bw", view: "side", poses: [deadFwd, deadBack], tempo: 520, cue: "Let your arms hang heavy. Swing them loosely forward and back with a small bounce." },
  { id: "golf-swings", name: "Golf swings", role: "routine", kit: "bw", view: "front", poses: [golfLow, golfHigh], tempo: 750, cue: "Hands together. Swing from low on one side to high over the other shoulder. Switch sides halfway." },
  { id: "marches", name: "Marches", role: "routine", kit: "bw", view: "side", poses: [marchA, stand, marchB, stand], tempo: 260, cue: "Knees up to hip height, arms swinging. Stay tall." },
  { id: "ballet-squats", name: "Ballet squats", role: "routine", kit: "bw", view: "front", poses: [plieUp, plieDown], tempo: 1000, cue: "Wide stance, toes turned out. Lower straight down with knees over toes, arms float up." },
  { id: "horseback-stance", name: "Horseback stance", role: "routine", kit: "bw", view: "front", poses: [horse, horse2], tempo: 1800, cue: "Feet wide, sink down as if on a horse and hold. Chest up, breathe slowly." },

  // cool-down
  { id: "hamstring-stretch", name: "Hamstring stretch", role: "cool", kit: "bw", view: "side", poses: [hamstring, hamstring2], tempo: 2000, cue: "Sit tall, reach towards your toes, breathe out." },
  { id: "quad-stretch", name: "Quad stretch", role: "cool", kit: "bw", view: "side", poses: [quadStretch, quadStretch2], tempo: 2000, cue: "Hold one foot behind you, knees together. Switch halfway." },
  { id: "childs-pose", name: "Child's pose", role: "cool", kit: "bw", view: "side", poses: [childPose, childPose2], tempo: 2200, cue: "Sit back on your heels, arms long, breathe slowly." },
  { id: "cobra", name: "Cobra stretch", role: "cool", kit: "bw", view: "side", poses: [cobra, cobra2], tempo: 2200, cue: "Hips down, press up gently through your hands." },
  { id: "chest-opener", name: "Chest opener", role: "cool", kit: "bw", view: "side", poses: [chestOpen, chestOpen2], tempo: 2000, cue: "Clasp your hands behind you and lift your chest." },
];

export const BY_ID = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
