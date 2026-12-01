(() => {
  "use strict";
  const KEY = "hillary-sculpt-v1";
  const LAYOUT = 2; // v2: Pilates is Day 3 inside the 5-day week
  // MET values (Compendium of Physical Activities): working sets ~5.0, rest/between-set time ~1.75
  const WORK_MET = 5.0, REST_MET = 1.75, PILATES_MET = 3.5;
  const EMPTY_SESSION = { running: false, accMs: 0, startAt: 0, workMs: 0, restMs: 0 };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let S = {
    week: 1, day: 1, profile: { ...PROFILE_DEFAULT }, logs: {}, history: [], last: {},
    session: { ...EMPTY_SESSION }, active: null, rest: null, cardioActive: null, doneDays: {},
  };
  let focus = -1, confirmReset = false, confirmClear = false;

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) S = Object.assign(S, JSON.parse(raw));
    } catch (e) { console.warn("load failed", e); }
    S.profile = Object.assign({ ...PROFILE_DEFAULT }, S.profile || {});
    if (S.layout !== LAYOUT) {
      // Day layout changed (old D3-D5 moved). Keep history, "last time" numbers and profile; clear only unfinished in-progress day logs.
      S.logs = {}; S.session = { ...EMPTY_SESSION }; S.active = null; S.rest = null; S.cardioActive = null;
      S.layout = LAYOUT; delete S.pilatesMin;
      save();
    }
    if (!S.doneDays || typeof S.doneDays !== "object") S.doneDays = {};
    if (!Number.isInteger(S.week) || S.week < 1 || S.week > 8) S.week = 1;
    if (!Number.isInteger(S.day) || S.day < 1 || S.day > DAYS.length) S.day = 1;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.warn("save failed", e); } }
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}

  const fmt = (ms) => {
    const t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
    const p = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${h}:${p(m)}:${p(s)}` : `${m}:${p(s)}`;
  };
  const phaseOf = (w) => Math.floor((w - 1) / 2);
  // Week B of phases 2-4 (weeks 4, 6, 8): +1 set on the first lift
  const setsFor = (w, idx, base) => base + (w % 2 === 0 && w >= 4 && idx === 0 ? 1 : 0);
  const ytUrl = (name) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(name.replace(/[()"]/g, "") + " form tutorial");
  const D = () => S.day - 1;
  const slots = () => PLAN[phaseOf(S.week)][D()];
  const prefix = () => `${S.week}-${S.day}-`;
  const cardioKey = () => `${prefix()}cardio`;
  const isPil = () => D() === PILATES_DAY;
  const pilKey = (i) => `${prefix()}pil-${i}`;
  // On the Pilates day the "block" is the class itself (timer + check + minutes), on other days the treadmill block
  const cardio = () => isPil()
    ? { kind: "pilates", title: "Hot-Mat Pilates Class", min: Math.max(10, Math.min(120, Number(logOf(cardioKey()).m) || 60)), met: PILATES_MET,
        steps: ["45-60 min hot-mat class (studio or follow-along video)", "Breathe through the heat; take child's pose whenever you need it", "Log the real class length in minutes below"] }
    : cardioFor(S.week, D());
  const logOf = (k) => S.logs[k] || { done: false, w: "", r: "", dur: 0 };

  // ---- Calories: Mifflin-St Jeor BMR -> kcal per MET-hour, personalised to her age/height/weight/sex ----
  function kcalPerMetHour() {
    const p = S.profile, kg = (Number(p.weightLb) || 138) * 0.45359, cm = (Number(p.heightIn) || 63) * 2.54, age = Number(p.age) || 32;
    const bmr = 10 * kg + 6.25 * cm - 5 * age + (p.sex === "M" ? 5 : -161);
    return bmr / 24;
  }

  // ---- Audio (iOS needs unlock in a user gesture) ----
  let actx = null;
  function unlockAudio() {
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      if (!actx) actx = new C();
      if (actx.state === "suspended") actx.resume();
      const o = actx.createOscillator(), g = actx.createGain(); g.gain.value = 0; o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.01);
    } catch (e) {}
  }
  function alertRestDone() {
    try {
      if (actx) {
        if (actx.state === "suspended") actx.resume();
        [0, 0.22, 0.44].forEach((off, i) => {
          const o = actx.createOscillator(), g = actx.createGain();
          o.frequency.value = [784, 988, 1175][i]; g.gain.value = 0.25; o.connect(g); g.connect(actx.destination);
          o.start(actx.currentTime + off); o.stop(actx.currentTime + off + 0.16);
        });
      }
    } catch (e) {}
    try { const ua = navigator.userActivation; if (navigator.vibrate && (!ua || ua.hasBeenActive)) navigator.vibrate([200, 100, 200]); } catch (e) {}
    const f = $("flash"); f.classList.remove("go"); void f.offsetWidth; f.classList.add("go");
  }

  // ---- Session logic ----
  const ensureRunning = (ts) => { if (!S.session.running) { S.session.running = true; S.session.startAt = ts; } };
  function closeRest(ts) { if (S.rest) { S.session.restMs += ts - S.rest.startAt; S.rest = null; } }
  function closeActive(ts) { let ms = 0; if (S.active) { ms = ts - S.active.startAt; S.session.workMs += ms; } const k = S.active && S.active.key; S.active = null; return { ms, k }; }
  function closeCardio(ts) {
    if (!S.cardioActive) return;
    const k = S.cardioActive.key, cur = logOf(k);
    S.logs[k] = { ...cur, dur: (cur.dur || 0) + (ts - S.cardioActive.startAt) };
    S.cardioActive = null;
  }

  function startSet(key) {
    const ts = Date.now();
    ensureRunning(ts); closeRest(ts); closeActive(ts); closeCardio(ts);
    S.active = { key, startAt: ts };
    save(); renderExercises(); tick();
  }
  function checkSet(key, exId) {
    const cur = logOf(key);
    if (cur.done) { S.logs[key] = { ...cur, done: false }; save(); renderExercises(); renderProgress(); return; }
    const ts = Date.now();
    ensureRunning(ts);
    const { ms, k } = closeActive(ts);
    closeRest(ts);
    S.logs[key] = { ...cur, done: true, dur: k === key ? ms : 0 };
    const ex = LIB[exId];
    S.rest = { startAt: ts, target: ex.rest, label: ex.n, alerted: false };
    save(); renderExercises(); renderProgress(); tick();
  }
  function toggleCardio() {
    const ts = Date.now(), k = cardioKey();
    if (S.cardioActive) { closeCardio(ts); }
    else { ensureRunning(ts); closeRest(ts); closeActive(ts); S.cardioActive = { key: k, startAt: ts }; }
    save(); renderExercises(); tick();
  }
  function checkCardio() {
    const ts = Date.now(), k = cardioKey(), cur = logOf(k);
    if (cur.done) { S.logs[k] = { ...cur, done: false }; }
    else { closeCardio(ts); S.logs[k] = { ...logOf(k), done: true }; }
    save(); renderExercises(); renderProgress(); tick();
  }
  function toggleSession() {
    const ts = Date.now();
    if (S.session.running) {
      S.session.accMs += ts - S.session.startAt; S.session.running = false;
      closeActive(ts); closeRest(ts); closeCardio(ts);
    } else { S.session.running = true; S.session.startAt = ts; }
    save(); renderExercises(); tick();
  }
  function clearDay() {
    const p = prefix();
    Object.keys(S.logs).forEach((k) => { if (k.indexOf(p) === 0) delete S.logs[k]; });
    S.session = { ...EMPTY_SESSION }; S.active = null; S.rest = null; S.cardioActive = null;
  }
  // Treadmill time: timed minutes if she used the treadmill timer, otherwise the planned minutes once checked off
  function cardioMs(now) {
    const lg = logOf(cardioKey());
    let ms = (lg.dur || 0) + (S.cardioActive ? now - S.cardioActive.startAt : 0);
    if (lg.done && ms < 60000) ms = cardio().min * 60000;
    return ms;
  }
  function liveTotals(now) {
    const sess = S.session.accMs + (S.session.running ? now - S.session.startAt : 0);
    const work = S.session.workMs + (S.active ? now - S.active.startAt : 0);
    const rest = S.session.restMs + (S.rest ? now - S.rest.startAt : 0);
    const cMs = cardioMs(now);
    let xMs = 0, xKcal = 0;
    const f = kcalPerMetHour();
    if (isPil()) PILATES_CHECK.forEach((it, i) => { if (it.met && logOf(pilKey(i)).done) { xMs += it.min * 60000; xKcal += f * it.met * it.min / 60; } });
    const restOther = Math.max(0, sess - work - cMs - xMs);
    const liftKcal = f * (WORK_MET * work + REST_MET * restOther) / 3600000;
    const cardioKcal = f * cardio().met * cMs / 3600000 + xKcal;
    return { sess, work, rest, cMs, liftKcal, cardioKcal, kcal: liftKcal + cardioKcal };
  }
  function counts() {
    let total = 0, done = 0, vol = 0;
    slots().forEach((sl, i) => {
      for (let k = 0; k < setsFor(S.week, i, sl[1]); k++) {
        total++;
        const lg = S.logs[`${prefix()}${i}-${k}`];
        if (lg && lg.done) { done++; vol += (Number(lg.w) || 0) * (parseFloat(lg.r) || 0); }
      }
    });
    const cDone = logOf(cardioKey()).done;
    let req = 0, reqDone = 0;
    if (isPil()) PILATES_CHECK.forEach((it, i) => { if (it.req) { req++; if (logOf(pilKey(i)).done) reqDone++; } });
    return { total: total + 1 + req, done: done + (cDone ? 1 : 0) + reqDone, sets: done, setTotal: total, req, reqDone, cDone, vol };
  }
  function finish() {
    const c = counts(); if (!c.done) return;
    const now = Date.now(), t = liveTotals(now);
    slots().forEach((sl, i) => {
      const parts = [];
      for (let k = 0; k < setsFor(S.week, i, sl[1]); k++) {
        const lg = S.logs[`${prefix()}${i}-${k}`];
        if (lg && lg.done && (lg.w || lg.r)) parts.push(`${lg.w || "BW"}×${lg.r || "?"}`);
      }
      if (parts.length) S.last[sl[0]] = `${parts.join(", ")} (W${S.week})`;
    });
    S.doneDays[`${S.week}-${S.day}`] = true;
    S.history.unshift({ date: new Date().toLocaleDateString(), ts: now, label: `W${S.week} D${S.day} ${DAYS[D()].short}`,
      sets: isPil() ? `${c.reqDone}/${c.req} ✓` : `${c.sets}/${c.setTotal}`, cardio: c.cDone ? `${Math.round(t.cMs / 60000)}m` : "—", volume: Math.round(c.vol),
      mins: Math.round(Math.max(t.sess, t.cMs) / 60000), kcal: Math.round(t.kcal) });
    clearDay(); save(); renderAll();
  }
  // ---- Rendering ----
  function renderSelectors() {
    $("weekSeg").innerHTML = PHASES.map((ph) => `<div class="weekblock"><span class="wblabel">${ph.name} <em>${ph.sub}</em></span><div class="seg">${
      ph.weeks.map((w) => `<button data-act="week" data-v="${w}" class="${S.week === w ? "on" : ""}">Week ${w}</button>`).join("")}</div></div>`).join("");
    $("daySeg").innerHTML = DAYS.map((d, i) => `<button data-act="day" data-v="${i + 1}" class="${S.day === i + 1 ? "on" : ""} ${S.doneDays[`${S.week}-${i + 1}`] ? "logged" : ""} ${d.pilates ? "pilbtn" : ""}"><small>${WEEKDAY[i]} · D${i + 1}</small>${d.short}</button>`).join("");
    const nDone = DAYS.filter((d, i) => S.doneDays[`${S.week}-${i + 1}`]).length;
    $("weekDone").innerHTML = `Week ${S.week}: <b>${nDone} / 5</b> training days logged · Sat + Sun full rest`;
    $("dayTitle").textContent = DAYS[D()].name;
    $("dayText").textContent = `${DAYS[D()].focus}. ${isPil() ? PILATES_NOTE[S.week - 1] : WEEK_NOTE[S.week - 1]}`;
    $("pfW").value = S.profile.weightLb; $("pfH").value = S.profile.heightIn; $("pfA").value = S.profile.age;
  }
  function renderMap() {
    let prim = [], sec = [];
    const sl = slots();
    if (isPil()) { prim = ["abs", "obliques", "glutes"]; sec = ["abductors", "adductors", "lowerBack", "upperBack", "hamstrings"]; }
    else if (focus >= 0 && focus < sl.length) { prim = LIB[sl[focus][0]].p; sec = LIB[sl[focus][0]].s; }
    else {
      sl.forEach((s) => LIB[s[0]].p.forEach((m) => { if (!prim.includes(m)) prim.push(m); }));
      sl.forEach((s) => LIB[s[0]].s.forEach((m) => { if (!prim.includes(m) && !sec.includes(m)) sec.push(m); }));
    }
    const fig = (ox) => `<circle cx="${70 + ox}" cy="20" r="13"/><rect x="${50 + ox}" y="38" width="40" height="98" rx="14"/><rect x="${33 + ox}" y="44" width="14" height="86" rx="7"/><rect x="${93 + ox}" y="44" width="14" height="86" rx="7"/><rect x="${51 + ox}" y="130" width="18" height="108" rx="8"/><rect x="${71 + ox}" y="130" width="18" height="108" rx="8"/>`;
    const shapes = SHAPES.map(([m, cx, cy, rx, ry]) => {
      const c = prim.includes(m) ? "#FF1E42" : sec.includes(m) ? "#F4A6B8" : "#24242c";
      const glow = prim.includes(m) ? ' filter="url(#glow)"' : "";
      return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"${glow}><title>${MUSCLE_NAME[m]}</title></ellipse>`;
    }).join("");
    $("bodyMap").innerHTML = `<svg viewBox="0 0 280 262" role="img" aria-label="Muscles worked"><defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g fill="#111116" stroke="#3a1520">${fig(0)}${fig(140)}</g>${shapes}<text x="70" y="256" text-anchor="middle" fill="#8b8b96" font-size="10" letter-spacing="2">FRONT</text><text x="210" y="256" text-anchor="middle" fill="#8b8b96" font-size="10" letter-spacing="2">BACK</text></svg>`;
    $("mapText").textContent = isPil() ? "Hot-mat Pilates: deep core, obliques and glutes, with hips, back and posture muscles assisting." : focus >= 0 && focus < sl.length ? `Showing ${LIB[sl[focus][0]].n}. Tap "Show on map" again to see the whole day.` : `Showing all of today's ${DAYS[D()].name} session. Tap "Show on map" on an exercise to see just that move.`;
  }
  function renderCardio(now) {
    const c = cardio(), k = cardioKey(), lg = logOf(k), act = S.cardioActive && S.cardioActive.key === k;
    const timed = (lg.dur || 0) + (act ? now - S.cardioActive.startAt : 0);
    const pil = c.kind === "pilates";
    return `<div class="ex cardio ${pil ? "pilcard" : ""} ${lg.done ? "done" : ""}">
      <div class="kicker">${pil ? "Day 3 · Wednesday · the burn" : (c.kind === "run" ? "Run rebuild" : "Treadmill engine") + " · finish strong"}</div>
      <div class="name">${pil ? "1. " + esc(c.title) : `${slots().length + 1}. Treadmill: ${esc(c.title)}`}</div>
      <div class="meta">${c.min} min · ~${c.met.toFixed(1)} MET · ${pil ? "core, hips, posture — low joint load" : c.kind === "run" ? "run day" : "incline-walk day (legs recover, fat burns)"}</div>
      <ul class="steps">${c.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      ${pil ? `<label class="field inline">Class minutes <input type="number" inputmode="numeric" min="10" max="120" data-key="${k}" data-f="m" value="${esc(lg.m || 60)}"></label>` : ""}
      <div class="cue">${pil ? "Use the timer during class, or just check it off — the minutes above are used for the calorie estimate." : c.kind === "run" ? "Easy = you can talk in full sentences. If anything aches past 3/10 or the next morning, repeat this week instead of moving on." : "No hanging on the rails — the posture is the point."}</div>
      <div class="row cardiorow">
        <button class="btn timebtn ${act ? "running" : ""}" data-act="cardio" ${act ? 'data-clive="1"' : ""}>${act ? "Pause " + fmt(timed) : timed > 0 ? "Resume " + fmt(timed) : pil ? "Start class timer" : "Start treadmill timer"}</button>
        <button class="btn check ${lg.done ? "on" : ""}" data-act="cardioCheck" aria-label="${lg.done ? "Undo cardio" : "Complete cardio"}">${lg.done ? "✓" : ""}</button>
      </div></div>${pil ? renderPilCheck() : ""}`;
  }
  function renderPilCheck() {
    return `<div class="ex pilcheck"><div class="kicker">Hydration + mobility checklist</div><div class="name">2. Recover like it's your job</div>
      ${PILATES_CHECK.map((it, i) => { const d = logOf(pilKey(i)).done; return `<button class="checkitem ${d ? "on" : ""}" data-act="pilCheck" data-i="${i}"><span class="box">${d ? "✓" : ""}</span><span>${esc(it.t)}${it.req ? "" : ` <em>(~${Math.round(kcalPerMetHour() * it.met * it.min / 60)} kcal)</em>`}</span></button>`; }).join("")}</div>`;
  }
  function renderExercises() {
    const now = Date.now();
    $("exList").innerHTML = slots().map((sl, i) => {
      const ex = LIB[sl[0]], n = setsFor(S.week, i, sl[1]);
      const tags = ex.p.map((m) => `<span><i class="dot p"></i>${MUSCLE_NAME[m]}</span>`).join("") + ex.s.map((m) => `<span><i class="dot s"></i>${MUSCLE_NAME[m]}</span>`).join("");
      let rows = "", allDone = true;
      for (let k = 0; k < n; k++) {
        const key = `${prefix()}${i}-${k}`, lg = logOf(key), act = S.active && S.active.key === key;
        if (!lg.done) allDone = false;
        const mid = lg.done ? `<div class="dur">${lg.dur ? fmt(lg.dur) : "Logged"}</div>`
          : `<button class="btn timebtn ${act ? "running" : ""}" data-act="${act ? "check" : "start"}" data-key="${key}" data-ex="${sl[0]}" ${act ? 'data-live="1"' : ""}>${act ? fmt(now - S.active.startAt) : "Start"}</button>`;
        rows += `<div class="setrow ${lg.done ? "done" : ""}"><div class="sl">Set ${k + 1}</div>
          <input type="number" inputmode="decimal" placeholder="lb" aria-label="Weight set ${k + 1}" data-key="${key}" data-f="w" value="${esc(lg.w)}">
          <input type="text" inputmode="decimal" placeholder="reps" aria-label="Reps set ${k + 1}" data-key="${key}" data-f="r" value="${esc(lg.r)}">
          ${mid}
          <button class="btn check ${lg.done ? "on" : ""}" data-act="check" data-key="${key}" data-ex="${sl[0]}" aria-label="${lg.done ? "Undo set" : "Complete set"}">${lg.done ? "✓" : ""}</button></div>`;
      }
      return `<div class="ex ${focus === i ? "focus" : ""} ${allDone ? "done" : ""}">
        <div class="name">${i + 1}. ${esc(ex.n)}</div>
        <div class="meta">${n} × ${esc(sl[2])} · rest ${fmt(ex.rest * 1000)} · ${esc(ex.eq)}</div>
        <div class="tags">${tags}</div>
        <div class="cue">${esc(ex.cue)}</div>
        ${S.last[sl[0]] ? `<div class="last">Last time: ${esc(S.last[sl[0]])}</div>` : ""}
        <div class="row"><a class="btn ghost" href="${ytUrl(ex.n)}" target="_blank" rel="noopener noreferrer">Watch tutorial ↗</a>
        <button class="btn ghost" data-act="focus" data-i="${i}">${focus === i ? "Hide on map" : "Show on map"}</button></div>
        ${rows}</div>`;
    }).join("") + renderCardio(now);
  }
  function renderProgress() {
    const c = counts(), pct = c.total ? Math.round(c.done / c.total * 100) : 0;
    $("progFill").style.width = pct + "%";
    $("progText").textContent = isPil() ? `Pilates class ${c.cDone ? "✓" : "—"} · checklist ${c.reqDone} of ${c.req}` : `${c.sets} of ${c.setTotal} sets · treadmill ${c.cDone ? "✓" : "—"}`;
    $("progPct").textContent = pct + "%";
    $("btnFinish").disabled = c.done === 0;
  }
  function renderHistory() {
    if (!S.history.length) { $("histWrap").innerHTML = `<p class="muted small">Finished sessions show up here after you tap Finish &amp; log.</p>`; return; }
    $("histWrap").innerHTML = `<div class="tablewrap"><table><thead><tr><th>Session</th><th>Date</th><th>Sets</th><th>Cardio</th><th>Vol (lb)</th><th>Min</th><th>kcal</th></tr></thead><tbody>${
      S.history.map((h) => `<tr><td>${esc(h.label)}</td><td>${esc(h.date)}</td><td>${esc(h.sets)}</td><td>${esc(h.cardio || "—")}</td><td>${Number(h.volume || 0).toLocaleString()}</td><td>${esc(h.mins)}</td><td>${esc(h.kcal)}</td></tr>`).join("")}</tbody></table></div>`;
  }
  function renderVolume() {
    const v = {};
    PLAN[phaseOf(S.week)].forEach((ds) => ds.forEach((sl, i) => {
      const n = setsFor(S.week, i, sl[1]);
      LIB[sl[0]].p.forEach((m) => { v[m] = (v[m] || 0) + n; });
      LIB[sl[0]].s.forEach((m) => { v[m] = (v[m] || 0) + n * 0.5; });
    }));
    const arr = Object.keys(v).map((k) => [MUSCLE_NAME[k], v[k]]).sort((a, b) => b[1] - a[1]);
    const max = arr[0][1];
    $("volCaption").textContent = `Week ${S.week} (${PHASES[phaseOf(S.week)].name}). Direct sets count 1; assisting sets count 0.5.`;
    $("volChart").innerHTML = arr.map(([l, n]) => `<div class="bar"><span class="bl">${l}</span><span class="bt"><span class="bf" style="display:block;width:${n / max * 100}%"></span></span><span class="bv">${n}</span></div>`).join("");
  }
  function renderCalib() {
    const f = kcalPerMetHour();
    $("calibText").textContent = `Calibrated for ${S.profile.age} y, ${S.profile.heightIn} in, ${S.profile.weightLb} lb (female): resting burn ≈ ${Math.round(f * 24)} kcal/day, so 1 MET ≈ ${Math.round(f)} kcal/hour for you. Today's ${isPil() ? "Pilates class" : "treadmill block"} ≈ ${Math.round(f * cardio().met * cardio().min / 60)} kcal.`;
  }
  function renderAll() { renderSelectors(); renderMap(); renderExercises(); renderProgress(); renderHistory(); renderVolume(); renderCalib(); tick(); }

  function tick() {
    const now = Date.now(), t = liveTotals(now);
    $("stSession").textContent = fmt(t.sess);
    $("stWork").textContent = fmt(t.work);
    $("stCardio").textContent = fmt(t.cMs);
    $("stKcal").textContent = Math.round(t.kcal);
    $("btnSession").textContent = S.session.running ? "Pause" : t.sess > 0 ? "Resume" : "Start session";
    const rb = $("restBanner");
    if (S.rest) {
      const el = now - S.rest.startAt, tgt = S.rest.target * 1000, done = el >= tgt;
      rb.classList.remove("hidden"); rb.classList.toggle("done", done);
      $("restLabel").textContent = done ? "Rest over. Back to work, gorgeous." : `Resting after ${S.rest.label}`;
      $("restClock").textContent = done ? "+" + fmt(el - tgt) : fmt(tgt - el);
      $("restTarget").textContent = "/ " + fmt(tgt);
      if (done && !S.rest.alerted) { S.rest.alerted = true; save(); alertRestDone(); }
    } else rb.classList.add("hidden");
    const an = $("activeNote");
    if (S.active && !S.rest) { an.classList.remove("hidden"); an.textContent = `Set in progress: ${fmt(now - S.active.startAt)}. Tap the check when you finish it.`; }
    else if (S.cardioActive) { an.classList.remove("hidden"); an.textContent = `${isPil() ? "Class" : "Treadmill"} running: ${fmt(t.cMs)} of ${cardio().min}:00.`; }
    else an.classList.add("hidden");
    document.querySelectorAll('[data-live="1"]').forEach((b) => { if (S.active) b.textContent = fmt(now - S.active.startAt); });
    document.querySelectorAll('[data-clive="1"]').forEach((b) => { if (S.cardioActive) b.textContent = "Pause " + fmt((logOf(S.cardioActive.key).dur || 0) + now - S.cardioActive.startAt); });
  }

  // ---- Export / import ----
  function exportData() {
    const blob = new Blob([JSON.stringify({ app: "hillary-sculpt-tracker", version: 1, exportedAt: new Date().toISOString(), history: S.history, last: S.last, profile: S.profile }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = `sculpt-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    $("ioMsg").textContent = "Backup file created. On iPhone choose Save to Files.";
  }
  function importData(file) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        if (!d || !Array.isArray(d.history)) throw new Error("Not a tracker backup");
        const seen = new Set(S.history.map((h) => (h.ts || "") + h.label + h.date));
        d.history.forEach((h) => { if (!seen.has((h.ts || "") + h.label + h.date)) S.history.push(h); });
        S.history.sort((a, b) => (b.ts || 0) - (a.ts || 0));
        if (d.last) S.last = Object.assign({}, d.last, S.last);
        if (d.profile) S.profile = Object.assign({ ...PROFILE_DEFAULT }, d.profile);
        save(); renderAll();
        $("ioMsg").textContent = `Imported ${d.history.length} sessions.`;
      } catch (e) { $("ioMsg").textContent = "That file isn't a valid backup."; }
    };
    r.readAsText(file);
  }

  // ---- Events ----
  document.addEventListener("click", (e) => {
    unlockAudio();
    const b = e.target.closest("[data-act]"); if (!b) return;
    const a = b.dataset.act;
    if (a !== "reset") confirmReset = false;
    if (a !== "clearHist") confirmClear = false;
    switch (a) {
      case "week": S.week = Number(b.dataset.v); focus = -1; save(); renderAll(); break;
      case "day": S.day = Number(b.dataset.v); focus = -1; save(); renderAll(); break;
      case "start": startSet(b.dataset.key); break;
      case "check": checkSet(b.dataset.key, b.dataset.ex); break;
      case "cardio": toggleCardio(); break;
      case "cardioCheck": checkCardio(); break;
      case "focus": { const i = Number(b.dataset.i); focus = focus === i ? -1 : i; renderMap(); renderExercises(); if (focus >= 0) $("bodyMap").scrollIntoView({ behavior: "smooth", block: "center" }); break; }
      case "toggleSession": toggleSession(); break;
      case "skipRest": closeRest(Date.now()); save(); tick(); break;
      case "rest30": if (S.rest) { S.rest.target += 30; S.rest.alerted = false; save(); tick(); } break;
      case "finish": finish(); break;
      case "pilCheck": { const k = pilKey(Number(b.dataset.i)), cur = logOf(k); S.logs[k] = { ...cur, done: !cur.done }; save(); renderExercises(); renderProgress(); renderCalib(); tick(); break; }
      case "reset": if (confirmReset) { clearDay(); confirmReset = false; save(); renderAll(); } else { confirmReset = true; } break;
      case "clearHist": if (confirmClear) { S.history = []; S.last = {}; confirmClear = false; save(); renderAll(); } else { confirmClear = true; } break;
      case "export": exportData(); break;
      case "import": $("importFile").click(); break;
    }
    $("btnReset").textContent = confirmReset ? "Tap again to reset" : "Reset";
    $("btnClearHist").textContent = confirmClear ? "Tap again to clear" : "Clear history";
  });
  $("exList").addEventListener("input", (e) => {
    const el = e.target; if (!el.dataset || !el.dataset.key) return;
    const cur = logOf(el.dataset.key); cur[el.dataset.f] = el.value; S.logs[el.dataset.key] = cur; save();
    if (el.dataset.f === "m") { renderCalib(); tick(); }
  });
  [["pfW", "weightLb"], ["pfH", "heightIn"], ["pfA", "age"]].forEach(([id, f]) => $(id).addEventListener("input", (e) => { S.profile[f] = e.target.value; save(); renderCalib(); tick(); }));
  $("importFile").addEventListener("change", (e) => { if (e.target.files[0]) importData(e.target.files[0]); e.target.value = ""; });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });

  load(); renderAll();
  setInterval(tick, 250);

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { scope: "./" }).then((r) => { window.__swRegistered = true; console.log("SW registered", r.scope); })
        .catch((err) => console.error("SW registration failed", err));
    });
  }
})();
