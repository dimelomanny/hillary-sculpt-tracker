// SCULPT // HILLARY — plan data: exercise library, 8 weeks (4 biweekly phases) x 5 days + treadmill blocks
const PROFILE_DEFAULT = { sex: "F", age: 32, heightIn: 63, weightLb: 138 };
const MUSCLE_NAME = {
  chest: "Chest", frontDelt: "Front delts", sideDelt: "Side delts", rearDelt: "Rear delts",
  traps: "Traps", upperBack: "Upper back", lats: "Lats", lowerBack: "Lower back", biceps: "Biceps",
  triceps: "Triceps", forearms: "Forearms", abs: "Abs", obliques: "Obliques", quads: "Quads",
  adductors: "Inner thighs", abductors: "Outer glutes", glutes: "Glutes", hamstrings: "Hamstrings", calves: "Calves",
};
const LIB = {
  // ---- Glutes / quads ----
  smSquat: { n: "Smith Squat", eq: "Smith machine", p: ["quads", "glutes"], s: ["adductors", "abs"], rest: 120, cue: "Feet slightly in front of the bar, sit down between your heels, chest proud, drive the floor away." },
  smSumoSquat: { n: "Smith Sumo Squat", eq: "Smith machine, wide stance", p: ["glutes", "adductors"], s: ["quads"], rest: 120, cue: "Wide stance, toes out 30-45°, knees track over toes, squeeze glutes hard at the top." },
  dbGoblet: { n: "Heel-Elevated Goblet Squat", eq: "Dumbbell + plate under heels", p: ["quads"], s: ["glutes", "abs"], rest: 90, cue: "Heels on a small plate, torso tall, knees forward, 2-second lowering into a deep squat." },
  kbSumoSquat: { n: "Kettlebell Sumo Squat", eq: "Kettlebell", p: ["glutes", "adductors"], s: ["quads"], rest: 75, cue: "Hold the bell by the horns between your legs, sink deep, pause one beat at the bottom." },
  smBSS: { n: "Smith Bulgarian Split Squat", eq: "Smith + bench for rear foot", p: ["glutes", "quads"], s: ["adductors"], rest: 90, cue: "Rear foot on the bench, slight forward lean for glutes, drop the back knee straight down. Sets are per leg." },
  dbBSS: { n: "DB Bulgarian Split Squat", eq: "Dumbbells + bench", p: ["glutes", "quads"], s: ["adductors"], rest: 90, cue: "Long stance, hinge slightly forward, push through the front heel. Sets are per leg." },
  smRevLunge: { n: "Smith Reverse Lunge", eq: "Smith machine", p: ["glutes", "quads"], s: ["hamstrings", "adductors"], rest: 90, cue: "Reach one leg back, front shin vertical, drive up through the front heel. Sets are per leg." },
  dbRevLunge: { n: "DB Reverse Lunge", eq: "Dumbbells", p: ["glutes", "quads"], s: ["hamstrings"], rest: 90, cue: "Controlled reach back, light knee tap, stand tall without pushing off the back foot. Per leg." },
  dbCurtsy: { n: "DB Curtsy Lunge", eq: "Dumbbells or one kettlebell", p: ["glutes", "abductors"], s: ["quads", "adductors"], rest: 75, cue: "Cross one leg behind on a diagonal, hips square, feel the side of the front glute. Per leg." },
  smSplitSquat: { n: "Smith Static Split Squat", eq: "Smith machine", p: ["quads", "glutes"], s: ["adductors"], rest: 90, cue: "Staggered stance, feet stay planted, straight down and up, 3-second lowering. Per leg." },
  legExt: { n: "Leg Extension Machine", eq: "Leg extension machine", p: ["quads"], s: [], rest: 60, cue: "Pad on the lower shin, squeeze hard at the top for one second, slow 3-second lowering." },
  legExtSA: { n: "Single-Leg Leg Extension", eq: "Leg extension machine", p: ["quads"], s: [], rest: 45, cue: "One leg at a time to fix imbalances; pause at full lockout. Per leg." },
  // ---- Glutes / hamstrings ----
  smHipThrust: { n: "Smith Hip Thrust", eq: "Smith + bench, pad on bar", p: ["glutes"], s: ["hamstrings"], rest: 120, cue: "Upper back on the bench edge, chin tucked, ribs down, shins vertical at the top, 1-second squeeze." },
  dbHipThrust: { n: "DB Hip Thrust", eq: "Dumbbell + bench", p: ["glutes"], s: ["hamstrings"], rest: 90, cue: "Dumbbell on the hip crease, drive through heels, posterior pelvic tilt at lockout." },
  slHipThrust: { n: "Single-Leg Hip Thrust", eq: "Bench (+ DB on hip optional)", p: ["glutes"], s: ["hamstrings", "abductors"], rest: 60, cue: "One foot planted, other knee hugged up, keep hips level the whole time. Per leg." },
  smRDL: { n: "Smith Romanian Deadlift", eq: "Smith machine", p: ["hamstrings", "glutes"], s: ["lowerBack", "forearms"], rest: 120, cue: "Soft knees, push hips back to the wall behind you, flat back, stop at a deep hamstring stretch." },
  dbRDL: { n: "DB Romanian Deadlift", eq: "Dumbbells", p: ["hamstrings", "glutes"], s: ["lowerBack", "forearms"], rest: 90, cue: "Bells skim the thighs, hips back, squeeze glutes to stand; no rounding." },
  slRDL: { n: "Single-Leg DB RDL", eq: "Dumbbell (hold rail if needed)", p: ["hamstrings", "glutes"], s: ["abductors", "lowerBack"], rest: 75, cue: "Hinge on one leg, hips square to the floor, reach the back heel long. Per leg." },
  kbRDL: { n: "Kettlebell Romanian Deadlift", eq: "Kettlebell", p: ["hamstrings", "glutes"], s: ["lowerBack"], rest: 75, cue: "Bell between the feet line, hips back, slow 3-second lowering, snap the hips through." },
  kbSumoDL: { n: "Kettlebell Sumo Deadlift", eq: "Kettlebell", p: ["glutes", "adductors"], s: ["hamstrings", "quads"], rest: 75, cue: "Wide stance, bell under your hips, chest up, push the floor apart as you stand." },
  legCurl: { n: "Leg Curl Machine", eq: "Leg curl machine", p: ["hamstrings"], s: ["calves"], rest: 60, cue: "Hips pressed into the pad, curl fully, 3-second lowering. Point toes up for more hamstring." },
  legCurlSA: { n: "Single-Leg Leg Curl", eq: "Leg curl machine", p: ["hamstrings"], s: ["calves"], rest: 45, cue: "One leg at a time, pause in the squeeze, no hip lift. Per leg." },
  cabKickback: { n: "Cable Glute Kickback", eq: "Cable, ankle strap, pulley low", p: ["glutes"], s: ["hamstrings"], rest: 45, cue: "Hinge slightly, kick back and a little out, no lower-back arch, squeeze at the top. Per leg." },
  cabAbduct: { n: "Standing Cable Hip Abduction", eq: "Cable, ankle strap, pulley low", p: ["abductors"], s: ["glutes"], rest: 45, cue: "Stand side-on, slight forward lean, sweep the leg out and slightly back. Per leg." },
  cabPullThrough: { n: "Cable Pull-Through", eq: "Cable, rope, pulley low", p: ["glutes", "hamstrings"], s: ["lowerBack"], rest: 60, cue: "Face away, hinge back between the legs, snap hips forward and squeeze." },
  kbSwing: { n: "Kettlebell Swing", eq: "Kettlebell", p: ["glutes", "hamstrings"], s: ["lowerBack", "abs", "forearms"], rest: 60, cue: "Hike the bell back, explode hips forward, bell floats to chest height. Hinge, don't squat." },
  smCalf: { n: "Smith Standing Calf Raise", eq: "Smith + plate under toes", p: ["calves"], s: [], rest: 45, cue: "Pause at the bottom stretch, rise all the way up, slow lowering. Great prep for running." },
  // ---- Back / shoulders / arms ----
  leverRow: { n: "Lever Row Machine (both arms)", eq: "Lever row machine", p: ["upperBack", "lats"], s: ["rearDelt", "biceps"], rest: 90, cue: "Chest on the pad, pull elbows back, squeeze shoulder blades together, slow release." },
  leverRowSA: { n: "Single-Arm Lever Row", eq: "Lever row machine, one arm", p: ["lats", "upperBack"], s: ["biceps", "obliques"], rest: 60, cue: "One arm at a time, drive the elbow toward your back pocket, big stretch forward. Per arm." },
  kneelPulldown: { n: "Kneeling Cable Lat Pulldown", eq: "Cable, straight bar, pulley high", p: ["lats"], s: ["biceps", "upperBack"], rest: 90, cue: "Kneel facing the stack, pull the bar to the upper chest, elbows drive down to your sides." },
  saPulldown: { n: "Single-Arm Kneeling Pulldown", eq: "Cable, single handle, pulley high", p: ["lats"], s: ["biceps"], rest: 60, cue: "Big stretch overhead, pull the elbow down to your hip. Per arm." },
  straightArm: { n: "Straight-Arm Cable Pulldown", eq: "Cable, rope, pulley high", p: ["lats"], s: ["triceps", "abs"], rest: 45, cue: "Hinge slightly, arms nearly straight, sweep the rope to your thighs." },
  dbRow: { n: "One-Arm DB Row", eq: "Dumbbell + flat bench", p: ["lats", "upperBack"], s: ["biceps", "rearDelt"], rest: 60, cue: "Hand and knee on the bench, flat back, pull the elbow toward the hip. Per arm." },
  dbCSRow: { n: "Chest-Supported Incline DB Row", eq: "Dumbbells + incline bench", p: ["upperBack"], s: ["lats", "rearDelt", "biceps"], rest: 60, cue: "Chest on the pad, row wide, squeeze shoulder blades for one second." },
  seatedCabRow: { n: "Seated Cable Row", eq: "Cable, V-bar, pulley low", p: ["upperBack", "lats"], s: ["biceps", "rearDelt"], rest: 75, cue: "Tall posture, pull to the stomach, let the shoulders reach forward on the return." },
  smInvRow: { n: "Smith Inverted Row", eq: "Smith bar at hip height (bodyweight)", p: ["upperBack", "lats"], s: ["biceps", "abs"], rest: 60, cue: "Body in a straight plank line, pull chest to the bar. Bend knees to make it easier." },
  rearFlyMachine: { n: "Rear Delt Fly Machine", eq: "Fly machine, rear-delt setting", p: ["rearDelt"], s: ["upperBack"], rest: 45, cue: "Face the pad, handles at shoulder height, sweep arms wide and back; light and strict." },
  cabFacePull: { n: "Cable Face Pull", eq: "Cable, rope, pulley at face height", p: ["rearDelt", "upperBack"], s: ["traps"], rest: 45, cue: "Pull the rope to your forehead, elbows high, thumbs back — instant posture." },
  dbYRaise: { n: "Incline Y-Raise", eq: "Dumbbells + incline bench", p: ["upperBack", "rearDelt"], s: ["sideDelt", "traps"], rest: 45, cue: "Chest on the incline pad, thumbs up, raise light bells in a Y shape." },
  dbOHP: { n: "Seated DB Shoulder Press", eq: "Dumbbells + upright bench", p: ["frontDelt", "sideDelt"], s: ["triceps"], rest: 75, cue: "Elbows slightly forward, lower to ear level, press up without shrugging." },
  dbArnold: { n: "DB Arnold Press", eq: "Dumbbells + upright bench", p: ["frontDelt", "sideDelt"], s: ["triceps"], rest: 75, cue: "Start palms facing you, rotate out as you press overhead." },
  kbPress: { n: "Half-Kneeling Kettlebell Press", eq: "Kettlebell", p: ["frontDelt", "sideDelt"], s: ["triceps", "abs", "obliques"], rest: 60, cue: "Bell in the rack, glute of the down knee squeezed, press straight up. Per arm." },
  dbLat: { n: "DB Lateral Raise", eq: "Dumbbells", p: ["sideDelt"], s: ["traps"], rest: 45, cue: "Lead with the elbows out to shoulder height, pinkies slightly up, no swinging." },
  cabLat: { n: "Single-Arm Cable Lateral Raise", eq: "Cable, single handle, pulley low", p: ["sideDelt"], s: [], rest: 45, cue: "Cable crosses in front of you, constant tension, 3-second lowering. Per arm." },
  dbCurl: { n: "DB Alternating Curl", eq: "Dumbbells", p: ["biceps"], s: ["forearms"], rest: 45, cue: "Elbows glued to your sides, twist the pinky up at the top." },
  dbHammer: { n: "DB Hammer Curl", eq: "Dumbbells", p: ["biceps", "forearms"], s: [], rest: 45, cue: "Palms face each other, no rocking." },
  cabCurl: { n: "Cable Curl", eq: "Cable, straight bar, pulley low", p: ["biceps"], s: ["forearms"], rest: 45, cue: "Elbows still, squeeze at the top, slow lowering." },
  dbInclineCurl: { n: "Incline DB Curl", eq: "Dumbbells + incline bench", p: ["biceps"], s: [], rest: 45, cue: "Arms hang behind you for a long stretch; strict reps." },
  cabPushdown: { n: "Cable Rope Pushdown", eq: "Cable, rope, pulley high", p: ["triceps"], s: [], rest: 45, cue: "Elbows pinned, split the rope at the bottom — this is your arm-toning move." },
  cabOHExt: { n: "Overhead Cable Triceps Extension", eq: "Cable, rope, pulley low", p: ["triceps"], s: [], rest: 45, cue: "Face away, elbows by your ears, deep stretch behind the head (back of the arm)." },
  dbTriKick: { n: "DB Triceps Kickback", eq: "Dumbbell + flat bench", p: ["triceps"], s: [], rest: 45, cue: "Upper arm parallel to the floor, extend fully and squeeze. Per arm." },
  dbSkull: { n: "DB Skull Crusher", eq: "Dumbbells + flat bench", p: ["triceps"], s: [], rest: 60, cue: "Palms facing in, lower beside your head, upper arms stay still." },
  // ---- Push / chest ----
  chestPress: { n: "Chest Press Machine", eq: "Chest press machine", p: ["chest"], s: ["frontDelt", "triceps"], rest: 90, cue: "Handles at mid-chest, shoulder blades back and down, press without locking hard." },
  chestPressSA: { n: "Single-Arm Machine Chest Press", eq: "Chest press machine, one arm", p: ["chest"], s: ["frontDelt", "triceps", "obliques"], rest: 60, cue: "One side at a time, brace so the torso doesn't twist. Per arm." },
  pecDeck: { n: "Pec Deck Fly", eq: "Fly machine, front setting", p: ["chest"], s: ["frontDelt"], rest: 45, cue: "Soft elbows, open to a stretch, hug forward and squeeze for one second." },
  dbInc: { n: "Incline DB Press", eq: "Dumbbells + bench at 30°", p: ["chest", "frontDelt"], s: ["triceps"], rest: 90, cue: "Lower to a deep stretch, press up and slightly in — lifts and shapes the upper chest." },
  smInc: { n: "Smith Incline Press", eq: "Smith + bench at 30°", p: ["chest", "frontDelt"], s: ["triceps"], rest: 90, cue: "Bar to the upper chest, elbows about 45°, shoulder blades pinned." },
  dbFlat: { n: "Flat DB Press", eq: "Dumbbells + flat bench", p: ["chest"], s: ["frontDelt", "triceps"], rest: 75, cue: "Forearms vertical, controlled lowering, press up." },
  cableLH: { n: "Low-to-High Cable Fly", eq: "Cable, single handle, pulley low", p: ["chest", "frontDelt"], s: [], rest: 45, cue: "Sweep up and across toward the opposite collarbone. Per arm." },
  smPushUp: { n: "Smith Incline Push-Up", eq: "Smith bar at hip height", p: ["chest", "triceps"], s: ["frontDelt", "abs"], rest: 60, cue: "Hands on the bar, body in one line, chest to the bar. Lower the bar each week to progress." },
  // ---- Core ----
  cabPallof: { n: "Cable Pallof Press", eq: "Cable, single handle, chest height", p: ["obliques", "abs"], s: [], rest: 45, cue: "Side-on to the stack, press straight out, resist the twist, hold 2 seconds. Per side." },
  deadBug: { n: "Dead Bug", eq: "Mat (light DB optional)", p: ["abs"], s: ["obliques"], rest: 45, cue: "Low back glued down, reach the opposite arm and leg long, exhale fully. Reps per side." },
  cabCrunch: { n: "Kneeling Cable Crunch", eq: "Cable, rope, pulley high", p: ["abs"], s: ["obliques"], rest: 45, cue: "Hips still, curl ribs toward the pelvis, exhale hard." },
  benchLegRaise: { n: "Lying Leg Raise (bench end)", eq: "Flat bench", p: ["abs"], s: ["obliques"], rest: 45, cue: "Hold the bench behind your head, lift legs, curl the pelvis up at the top, slow lowering." },
  cabWoodchop: { n: "Cable Woodchop", eq: "Cable, single handle", p: ["obliques"], s: ["abs"], rest: 45, cue: "Rotate from the ribs with long arms, pivot the back foot. Per side — waist cinching." },
  sidePlank: { n: "Side Plank", eq: "Mat", p: ["obliques"], s: ["abductors", "abs"], rest: 30, cue: "Elbow under shoulder, hips high, body in one line. Reps column = seconds per side." },
  kbSuitcase: { n: "Kettlebell Suitcase Carry", eq: "Kettlebell, one hand", p: ["obliques", "forearms"], s: ["traps", "abs"], rest: 45, cue: "Heavy bell in one hand, walk tall without leaning. Reps column = steps or seconds per side." },
  // ---- Full-body / kettlebell conditioning ----
  kbGobletRev: { n: "Kettlebell Goblet Reverse Lunge", eq: "Kettlebell", p: ["glutes", "quads"], s: ["abs"], rest: 60, cue: "Bell at the chest, reach back, tap the knee, drive through the front heel. Per leg." },
  kbClean: { n: "Kettlebell Clean & Press", eq: "Kettlebell", p: ["frontDelt", "glutes"], s: ["hamstrings", "triceps", "abs"], rest: 60, cue: "Hinge, pull the bell to the rack (soft catch), then press overhead. Per arm." },
  dbThruster: { n: "DB Thruster", eq: "Dumbbells", p: ["quads", "frontDelt"], s: ["glutes", "triceps", "abs"], rest: 60, cue: "Front squat with bells at the shoulders, drive up and press overhead in one motion." },
  kbHalo: { n: "Kettlebell Halo", eq: "Light kettlebell", p: ["frontDelt", "obliques"], s: ["upperBack", "triceps"], rest: 30, cue: "Circle the bell around your head, ribs down, slow. Reps per direction." },
  kbFinisher: { n: "KB Conditioning Finisher (EMOM)", eq: "Kettlebell", p: ["glutes", "hamstrings"], s: ["quads", "abs", "frontDelt"], rest: 30, cue: "Every minute on the minute: 10 swings + 5 goblet squats, rest the remainder. Sets = rounds; log the bell weight." },
  kbFinisher2: { n: "KB Ladder Finisher", eq: "Kettlebell", p: ["glutes", "quads"], s: ["hamstrings", "abs", "frontDelt"], rest: 45, cue: "Each round: 12 swings, 8 goblet squats, 4 halos per direction. Move quick, form stays perfect." },
};

const DAYS = [
  { name: "Lower: Glutes & Quads", short: "Glute/Quad", focus: "Glutes, quads, inner and outer thighs + incline walk" },
  { name: "Upper: Back, Shoulders & Arms", short: "Back/Arms", focus: "Upper back, lats, delts, arms + run rebuild" },
  { name: "Hot-Mat Pilates", short: "Pilates", focus: "45-60 min hot-mat class + hydration and mobility checklist. Core, hips and posture, low joint load", pilates: true },
  { name: "Lower: Glutes & Hamstrings", short: "Glute/Ham", focus: "Glutes, hamstrings, posterior chain + incline walk" },
  { name: "Push, Full-Body Sculpt & KB", short: "Push/KB", focus: "Chest, shoulders, posture, core + kettlebell conditioning + run rebuild" },
];
const WEEKDAY = ["Mon", "Tue", "Wed", "Thu", "Fri"]; // Sat + Sun = full rest
const PILATES_DAY = 2; // day index (D3)
const PILATES_CHECK = [
  { t: "Pre-hydrate: 500-750 ml water + electrolytes 1-2 h before class", req: true },
  { t: "After class: 500 ml+ water with electrolytes and a protein-forward meal (25-35 g)", req: true },
  { t: "5-min mobility cooldown: couch stretch, 90/90 hips, open books (T-spine)", req: true },
  { t: "Optional: 10-15 min easy flat walk (2.8-3.0 mph) or gentle stretch later in the day", req: false, met: 3.0, min: 15 },
];
const PILATES_NOTE = [
  "Phase 1: learn the class flow; stay at your own pace in the heat, breaks are fine.",
  "Phase 1: same class, focus on breathing and pelvic control.",
  "Phase 2: hold the long holds a little longer; keep the low back glued on ab work.",
  "Phase 2: add the harder variations you skipped in week 3.",
  "Phase 3: quality over intensity — Thursday's glute/hamstring day is tomorrow.",
  "Phase 3: full class, full effort on core sequences.",
  "Phase 4: strongest week — challenge the side-lying and bridge series.",
  "Phase 4: peak week. Keep hydration perfect; you're running 25 min on Friday.",
];
const PHASES = [
  { name: "Phase 1", sub: "Foundation", weeks: [1, 2] },
  { name: "Phase 2", sub: "Build", weeks: [3, 4] },
  { name: "Phase 3", sub: "Sculpt", weeks: [5, 6] },
  { name: "Phase 4", sub: "Peak", weeks: [7, 8] },
];
const WEEK_NOTE = [
  "Phase 1, week A: learn the moves and log your starting weights. Stop each set 2-3 reps short of failure.",
  "Phase 1, week B: same exercises — beat Week 1 by one rep or a little weight on each lift (1-2 reps in the tank).",
  "Phase 2, week A: fresh exercises. Find working weights at 2-3 reps in the tank.",
  "Phase 2, week B: beat Week 3. First lift of each lifting day gets an extra set.",
  "Phase 3, week A: new rotation, shorter rests on isolation moves. 2 reps in the tank.",
  "Phase 3, week B: beat Week 5. First lift gets an extra set.",
  "Phase 4, week A: final rotation, strongest version of you. 1-2 reps in the tank.",
  "Phase 4, week B: peak week — beat Week 7, first lift gets an extra set. Then restart Phase 1 and crush your old numbers.",
];

// PLAN[phase][day] = [[exerciseId, sets, reps], ...]  (lifting ~45-55 min; treadmill block is added after)
const PLAN = [
  [ // Phase 1 — Foundation (weeks 1-2)
    [["smSquat", 4, "8-10"], ["smHipThrust", 4, "10-12"], ["dbRevLunge", 3, "10 / leg"], ["legExt", 3, "12-15"], ["cabAbduct", 3, "15 / leg"], ["deadBug", 3, "8 / side"]],
    [["kneelPulldown", 4, "10-12"], ["leverRow", 3, "10-12"], ["dbOHP", 3, "10-12"], ["dbLat", 3, "12-15"], ["rearFlyMachine", 3, "15"], ["dbCurl", 3, "10-12"], ["cabPushdown", 3, "12-15"]],
    [], // D3 = Hot-Mat Pilates (see PILATES_CHECK)
    [["smRDL", 4, "8-10"], ["dbHipThrust", 3, "12"], ["legCurl", 3, "10-12"], ["dbCurtsy", 3, "10 / leg"], ["cabKickback", 3, "12-15 / leg"], ["smCalf", 3, "12-15"]],
    [["chestPress", 4, "10-12"], ["kbSwing", 4, "15"], ["smInvRow", 3, "8-12"], ["pecDeck", 3, "12-15"], ["cabFacePull", 3, "15"], ["cabPallof", 3, "10 / side"], ["kbFinisher", 5, "EMOM"]],
  ],
  [ // Phase 2 — Build (weeks 3-4)
    [["smSumoSquat", 4, "8-10"], ["dbBSS", 3, "8-10 / leg"], ["smHipThrust", 3, "8-10"], ["legExtSA", 3, "12 / leg"], ["kbSumoSquat", 3, "15"], ["cabCrunch", 3, "12-15"]],
    [["leverRowSA", 4, "10 / arm"], ["saPulldown", 3, "10-12 / arm"], ["dbArnold", 3, "10"], ["cabLat", 3, "12-15 / arm"], ["cabFacePull", 3, "15"], ["dbHammer", 3, "10-12"], ["dbTriKick", 3, "12 / arm"]],
    [], // D3 = Hot-Mat Pilates (see PILATES_CHECK)
    [["dbRDL", 4, "10"], ["slHipThrust", 3, "10-12 / leg"], ["legCurlSA", 3, "10-12 / leg"], ["cabPullThrough", 3, "12-15"], ["cabAbduct", 3, "15 / leg"], ["smCalf", 3, "15"]],
    [["smInc", 4, "8-10"], ["kbClean", 3, "8 / arm"], ["dbRow", 3, "10-12 / arm"], ["cableLH", 3, "12-15 / arm"], ["rearFlyMachine", 3, "15"], ["cabWoodchop", 3, "12 / side"], ["kbFinisher2", 4, "rounds"]],
  ],
  [ // Phase 3 — Sculpt (weeks 5-6)
    [["smSquat", 4, "6-8"], ["smRevLunge", 3, "8-10 / leg"], ["dbHipThrust", 3, "12-15"], ["legExt", 3, "12-15"], ["dbCurtsy", 3, "10 / leg"], ["deadBug", 3, "10 / side"]],
    [["leverRow", 4, "8-10"], ["kneelPulldown", 3, "10-12"], ["dbOHP", 3, "8-10"], ["dbLat", 4, "12-15"], ["dbYRaise", 3, "12"], ["dbInclineCurl", 3, "10-12"], ["dbSkull", 3, "10-12"]],
    [], // D3 = Hot-Mat Pilates (see PILATES_CHECK)
    [["smRDL", 4, "6-8"], ["smHipThrust", 4, "8-10"], ["legCurl", 3, "10-12"], ["slRDL", 3, "10 / leg"], ["cabKickback", 3, "15 / leg"], ["smCalf", 3, "12"]],
    [["dbFlat", 4, "8-10"], ["kbSwing", 4, "15"], ["leverRowSA", 3, "10 / arm"], ["pecDeck", 3, "12-15"], ["cabFacePull", 3, "15"], ["cabPallof", 3, "12 / side"], ["kbFinisher", 6, "EMOM"]],
  ],
  [ // Phase 4 — Peak (weeks 7-8)
    [["smSumoSquat", 4, "6-8"], ["smBSS", 3, "8 / leg"], ["smHipThrust", 4, "8-10"], ["smSplitSquat", 2, "10 / leg"], ["legExtSA", 3, "12 / leg"], ["benchLegRaise", 3, "12-15"]],
    [["saPulldown", 4, "10 / arm"], ["dbCSRow", 3, "10-12"], ["kbPress", 3, "8 / arm"], ["cabLat", 4, "12-15 / arm"], ["rearFlyMachine", 3, "15-20"], ["cabCurl", 3, "10-12"], ["cabPushdown", 3, "12-15"]],
    [], // D3 = Hot-Mat Pilates (see PILATES_CHECK)
    [["dbRDL", 4, "8"], ["slHipThrust", 3, "12 / leg"], ["legCurlSA", 3, "10 / leg"], ["kbSumoDL", 3, "12"], ["cabAbduct", 3, "15-20 / leg"], ["deadBug", 3, "10 / side"]],
    [["chestPress", 4, "8-10"], ["kbClean", 4, "8 / arm"], ["seatedCabRow", 3, "10-12"], ["cableLH", 3, "12-15 / arm"], ["dbYRaise", 3, "12"], ["kbSuitcase", 3, "30s / side"], ["kbFinisher2", 4, "rounds"]],
  ],
];

// ---- Treadmill / return-to-running blocks ----
// Runs on D2 (Tue) + D5 (Fri), never on back-to-back days; incline walks on D1 (Mon) + D4 (Thu). D3 (Wed) = Pilates, no treadmill.
// met = average MET for the whole block (Compendium of Physical Activities 2024 values, weighted by time).
const RUN = [
  { min: 24, met: 5.2, title: "Walk / Jog Intervals", steps: ["3 min brisk walk warm-up (3.3-3.5 mph)", "6 rounds: 1 min easy jog (4.3-4.8 mph) / 2 min brisk walk", "3 min easy walk cool-down"] },
  { min: 25, met: 5.4, title: "Walk / Jog Intervals", steps: ["3 min brisk walk warm-up", "7 rounds: 1 min easy jog / 2 min brisk walk", "1 min easy walk cool-down"] },
  { min: 23, met: 6.0, title: "Building Jog Intervals", steps: ["3 min brisk walk warm-up", "5 rounds: 2 min easy jog / 90 s walk", "2-3 min easy walk cool-down"] },
  { min: 25, met: 6.4, title: "Building Jog Intervals", steps: ["3 min brisk walk warm-up", "5 rounds: 3 min easy jog / 90 s walk", "Last walk break = cool-down"] },
  { min: 23, met: 7.0, title: "Run Blocks", steps: ["3 min brisk walk warm-up", "3 rounds: 5 min easy jog / 1 min walk", "2 min easy walk cool-down"] },
  { min: 24, met: 7.4, title: "Longer Run Blocks → 15 min", steps: ["3 min brisk walk warm-up", "Session A (Tue): 8 min jog / 1 min walk / 8 min jog", "Session B (Fri): 15 min continuous easy jog", "2 min easy walk cool-down"] },
  { min: 25, met: 7.8, title: "Continuous Easy Run", steps: ["3 min brisk walk warm-up", "20 min continuous easy run (conversational pace, 4.8-5.5 mph)", "Optional finisher: 4 × 30 s at 6-8% incline, 60 s walk between", "2 min easy walk cool-down"] },
  { min: 28, met: 8.0, title: "Continuous Easy Run", steps: ["3 min brisk walk warm-up", "22-25 min continuous easy run (Fri: aim for the full 25)", "Optional tempo finisher: 2 × 1 min slightly faster than easy pace", "2 min easy walk cool-down"] },
];
const WALK = [
  { min: 20, met: 5.0, title: "Incline Walk", steps: ["20 min at 3.0 mph, 6-8% incline", "Hands off the rails, tall posture, nose breathing if you can"] },
  { min: 20, met: 5.3, title: "Incline Walk", steps: ["20 min at 3.0-3.2 mph, 8% incline", "Hands off the rails"] },
  { min: 22, met: 5.8, title: "Incline Walk", steps: ["22 min at 3.0-3.2 mph, 8-10% incline"] },
  { min: 22, met: 6.0, title: "Incline Walk", steps: ["22 min at 3.2 mph, 10% incline"] },
  { min: 20, met: 6.2, title: "Incline Walk + Jog Pickups", steps: ["15 min at 3.2 mph, 10-12% incline", "Then 5 min flat: alternate 30 s easy jog / 30 s walk"] },
  { min: 20, met: 6.4, title: "Incline Walk + Jog Pickups", steps: ["14 min at 3.2-3.4 mph, 10-12% incline", "Then 6 min flat: alternate 1 min easy jog / 1 min walk"] },
  { min: 20, met: 6.6, title: "Incline Intervals", steps: ["5 rounds: 3 min at 12% incline / 1 min at 3% (3.2-3.5 mph)"] },
  { min: 20, met: 6.8, title: "Incline Intervals", steps: ["5 rounds: 3 min at 12-15% incline / 1 min at 3% (3.3-3.5 mph)"] },
];
const RUN_DAYS = [1, 4]; // day index 1 = D2 (Tue), 4 = D5 (Fri)
function cardioFor(week, dayIdx) {
  if (dayIdx === PILATES_DAY) return null;
  const isRun = RUN_DAYS.includes(dayIdx);
  const b = (isRun ? RUN : WALK)[week - 1];
  let steps = b.steps;
  if (isRun && week === 6) steps = steps.filter((s) => !s.startsWith(dayIdx === 1 ? "Session B" : "Session A"));
  return { ...b, steps, kind: isRun ? "run" : "walk" };
}
const SHAPES = [
  ["frontDelt",52,52,7,8],["frontDelt",88,52,7,8],["sideDelt",40,54,5,7],["sideDelt",100,54,5,7],
  ["chest",61,65,10,8],["chest",79,65,10,8],["biceps",40,80,5,12],["biceps",100,80,5,12],
  ["forearms",40,111,5,14],["forearms",100,111,5,14],["abs",70,97,8,18],["obliques",57,100,4,13],["obliques",83,100,4,13],
  ["quads",60,167,8,26],["quads",80,167,8,26],["adductors",66,146,3,10],["adductors",74,146,3,10],
  ["calves",60,214,6,16],["calves",80,214,6,16],["traps",210,46,13,6],["sideDelt",180,54,5,7],["sideDelt",240,54,5,7],
  ["rearDelt",192,52,7,8],["rearDelt",228,52,7,8],["upperBack",210,65,12,8],["lats",199,87,7,16],["lats",221,87,7,16],
  ["lowerBack",210,112,6,12],["triceps",180,80,5,12],["triceps",240,80,5,12],["forearms",180,111,5,14],["forearms",240,111,5,14],
  ["abductors",193,134,4,8],["abductors",227,134,4,8],
  ["glutes",201,141,9,10],["glutes",219,141,9,10],["hamstrings",200,174,8,22],["hamstrings",220,174,8,22],
  ["calves",200,214,7,16],["calves",220,214,7,16],
];
