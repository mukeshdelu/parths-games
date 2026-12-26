"use strict";
/* रिद्धि vs पार्थ: गुब्बारा जंग और रस्साकशी */

const KIDS = [
  { name: "पार्थ", won: "पार्थ जीत गया!", shirt: "#2f8fe8", dark: "#10203f" },
  { name: "रिद्धि", won: "रिद्धि जीत गई!", shirt: "#e8467c", dark: "#fbd38d" }
];

/* चुनने वाला मेन्यू: groups = [{ key, label, opts: { value: "नाम" } }] */
function menu(stage, title, text, groups, go) {
  const pick = {};
  stage.innerHTML = `<div class="panel"><p class="big">${title}</p><p>${text}</p>
    ${groups.map((g) => `<div class="group" data-g="${g.key}"><p>${g.label}</p><div class="row">
      ${Object.entries(g.opts).map(([k, v]) => `<button class="chip" data-v="${k}">${v}</button>`).join("")}</div></div>`).join("")}
    <div class="row"><button class="btn" id="go">शुरू करो</button></div></div>`;
  const last = (save.menu = save.menu || {});
  const refresh = () => stage.querySelectorAll("[data-need]").forEach((x) => { x.hidden = pick.players === "2"; });
  groups.forEach((g) => {
    const box = stage.querySelector(`[data-g="${g.key}"]`);
    if (g.solo) box.dataset.need = "1";
    const chips = [...box.querySelectorAll(".chip")];
    const set = (v) => { pick[g.key] = v; chips.forEach((c) => c.setAttribute("aria-pressed", c.dataset.v === v)); refresh(); };
    chips.forEach((c) => (c.onclick = () => set(c.dataset.v)));
    set(last[g.key] in g.opts ? last[g.key] : Object.keys(g.opts)[0]);
  });
  $("go").onclick = () => { Object.assign(last, pick); store(); go(pick); };
}
const PLAYER_GROUPS = [
  { key: "players", label: "कौन खेलेगा?", opts: { 1: "मैं और कंप्यूटर", 2: "हम दोनों साथ" } },
  { key: "me", label: "तुम कौन हो?", solo: true, opts: { 0: "पार्थ", 1: "रिद्धि" } },
  { key: "level", label: "कंप्यूटर कितना तेज़?", solo: true, opts: { 0: "आसान ★", 1: "ठीक-ठाक ★★", 2: "धाकड़ ★★★" } }
];

/* बच्चे का कार्टून। (x, y) पैरों की जगह है */
function drawKid(c, who, x, y, face, o = {}) {
  const k = KIDS[who], skin = "#c98d5e", walk = o.walk || 0;
  c.save(); c.translate(x, y); c.scale(face * (o.size || 1), o.size || 1); c.rotate(o.lean || 0);
  c.lineCap = "round"; c.lineJoin = "round";
  if (who === 1) { // चोटी
    c.strokeStyle = "#24160f"; c.lineWidth = 12; c.beginPath(); c.moveTo(-14, -86); c.quadraticCurveTo(-34, -74, -27 - walk * 4, -46); c.stroke();
    c.fillStyle = "#ffc53d"; c.beginPath(); c.arc(-25, -76, 6, 0, 7); c.fill();
  }
  c.strokeStyle = k.dark; c.lineWidth = 11;
  c.beginPath(); c.moveTo(-7, -32); c.lineTo(-8 - walk * 11, -5); c.moveTo(7, -32); c.lineTo(8 + walk * 11, -5); c.stroke();
  c.strokeStyle = "#fff"; c.lineWidth = 9;
  c.beginPath(); c.moveTo(-8 - walk * 11, -4); c.lineTo(-2 - walk * 11, -4); c.moveTo(8 + walk * 11, -4); c.lineTo(14 + walk * 11, -4); c.stroke();
  c.fillStyle = k.shirt; c.beginPath();
  if (who === 1) { c.moveTo(-13, -64); c.lineTo(13, -64); c.lineTo(21, -24); c.lineTo(-21, -24); } // फ्रॉक
  else c.rect(-16, -64, 32, 36);
  c.closePath(); c.fill();
  c.strokeStyle = skin; c.lineWidth = 9; c.beginPath();
  if (o.pull) { c.moveTo(-8, -56); c.lineTo(26, -46); c.moveTo(10, -56); c.lineTo(34, -46); }
  else if (o.throwing) { c.moveTo(12, -58); c.lineTo(32, -74); c.moveTo(-12, -58); c.lineTo(-22, -40); }
  else { c.moveTo(13, -58); c.lineTo(24, -42); c.moveTo(-13, -58); c.lineTo(-22, -40); }
  c.stroke();
  c.fillStyle = skin; c.beginPath(); c.arc(0, -82, 20, 0, 7); c.fill();
  c.fillStyle = "#24160f"; c.beginPath(); c.arc(0, -85, 21, Math.PI * 0.95, Math.PI * 1.98); c.quadraticCurveTo(4, -92, -20, -80); c.fill();
  if (who === 0) { c.beginPath(); c.moveTo(-6, -103); c.lineTo(4, -112); c.lineTo(9, -102); c.fill(); }
  c.fillStyle = "#1a1208"; c.strokeStyle = "#1a1208"; c.lineWidth = 2.5;
  if (o.hurt) {
    for (const ex of [2, 13]) { c.beginPath(); c.moveTo(ex - 3, -84); c.lineTo(ex + 3, -78); c.moveTo(ex + 3, -84); c.lineTo(ex - 3, -78); c.stroke(); }
    c.beginPath(); c.arc(8, -70, 4, 0, 7); c.fill();
  } else {
    c.beginPath(); c.arc(2, -81, 2.8, 0, 7); c.arc(13, -81, 2.8, 0, 7); c.fill();
    c.beginPath(); c.arc(8, -76, 6, 0.3, 2.6); c.stroke();
  }
  c.restore();
}
function bigText(c, text, x, y, size = 54) {
  c.font = `800 ${size}px 'Baloo 2','Nirmala UI',sans-serif`; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineJoin = "round";
  c.lineWidth = size / 5; c.strokeStyle = "#1d1b4b"; c.strokeText(text, x, y); c.fillStyle = "#fff8e7"; c.fillText(text, x, y);
}

/* ---------- गुब्बारा जंग ---------- */
function battle(stage) {
  let stop = null;
  menu(stage, "🎈 गुब्बारा जंग", "पानी के गुब्बारे मारो! जो पहले 2 राउंड जीते, वही विजेता।", PLAYER_GROUPS, (p) => { stop = fight(stage, p); });
  return () => stop && stop();
}
function fight(stage, opt) {
  const two = opt.players === "2", me = +opt.me, level = +opt.level;
  const pad = (i) => `<div class="fight-pad" style="--c:${KIDS[i].shirt}" data-p="${i}">
    <button data-b="u" aria-label="${KIDS[i].name} कूदो">▲</button><button data-b="t" class="throw" aria-label="${KIDS[i].name} गुब्बारा मारो">🎈</button>
    <button data-b="l" aria-label="${KIDS[i].name} बाएँ">◀</button><button data-b="r" aria-label="${KIDS[i].name} दाएँ">▶</button></div>`;
  stage.innerHTML = `<canvas id="fv" width="800" height="450" aria-label="गुब्बारा जंग का मैदान"></canvas>
    <div class="pads ${two ? "" : "one"}">${two ? pad(0) + pad(1) : pad(me)}</div>
    <p class="hint">${two ? "कीबोर्ड: पार्थ A D चलना, W कूदना, S मारना। रिद्धि ◀ ▶ चलना, ▲ कूदना, ▼ मारना।"
      : "कीबोर्ड: ◀ ▶ चलना, ▲ कूदना, स्पेस से मारना।"} आसमान से गिरते ❤️ और ⚡ पकड़ो।</p>`;
  const cv = $("fv"), c = cv.getContext("2d");
  const FLOOR = 395, PLAT = { l: 310, r: 490, y: 296 };
  const wins = [0, 0];
  let P, shots, drops, bits, time, phase, clock, round = 1, banner, nextDrop, raf, last = 0, dead = false, t = 0;

  function reset() {
    P = [0, 1].map((i) => ({ i, x: i ? 660 : 140, y: FLOOR, vx: 0, vy: 0, face: i ? -1 : 1, hp: 100, cool: 0, power: 0, hurt: 0, safe: 0, think: 0, in: {} }));
    shots = []; drops = []; bits = []; time = 45; phase = "ready"; clock = 0; nextDrop = 5; banner = `राउंड ${round}`;
  }
  const splash = (x, y, col, n) => { for (let i = 0; i < n; i++) bits.push({ x, y, vx: rand(-190, 190), vy: rand(-280, -30), life: 0.6, col }); };

  function toss(p) {
    const big = p.power > 0;
    if (big) p.power--;
    shots.push({ x: p.x + p.face * 30, y: p.y - 74, vx: p.face * 480 + p.vx * 0.4, vy: -230, r: big ? 19 : 11, dmg: big ? 22 : 10, from: p.i });
    p.cool = two || p.i === me ? 0.55 : [0.9, 0.6, 0.42][level]; beep(big ? 260 : 380, 0.07);
  }
  function computer(p, foe, dt) {
    p.think -= dt;
    if (p.think > 0) { p.in.u = false; return; }
    p.think = [0.45, 0.26, 0.13][level] * (0.7 + Math.random() * 0.6);
    const gap = Math.abs(foe.x - p.x), toFoe = Math.sign(foe.x - p.x) || 1;
    let go = gap > 330 ? toFoe : gap < 190 ? -toFoe : Math.random() < 0.5 ? rand(-1, 1) : 0;
    if (go === -toFoe && (p.x < 60 || p.x > 740)) go = toFoe;
    const gift = drops[0];
    if (gift && Math.random() < 0.4 + level * 0.25) go = Math.abs(gift.x - p.x) < 15 ? 0 : Math.sign(gift.x - p.x);
    p.in.l = go < 0; p.in.r = go > 0;
    const danger = shots.some((s) => s.from !== p.i && Math.abs(s.x - p.x) < 150 && Math.sign(s.vx) === Math.sign(p.x - s.x));
    p.in.u = danger && Math.random() < [0.1, 0.4, 0.8][level];
    p.in.t = gap < 400 && Math.random() < [0.35, 0.7, 1][level];
  }
  function hurt(p, s) {
    p.hp = Math.max(0, p.hp - s.dmg); p.hurt = 0.22; p.safe = 0.45; p.vx = Math.sign(s.vx) * 220;
    splash(s.x, s.y, KIDS[s.from].shirt, s.r > 12 ? 26 : 14); beep(140, 0.15, "square");
  }
  function endRound() {
    const d = P[0].hp - P[1].hp;
    phase = "over"; clock = 0;
    if (!d) { banner = "बराबरी! फिर से"; return; }
    const w = d > 0 ? 0 : 1;
    wins[w]++; round++; banner = KIDS[w].won; yay();
  }
  function step(dt) {
    t += dt; clock += dt;
    bits.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 800 * dt; b.life -= dt; });
    bits = bits.filter((b) => b.life > 0);
    if (phase === "ready") { if (clock > 1.2) { phase = "play"; banner = "मारो!"; clock = 0; } return; }
    if (phase === "over") {
      if (clock > 1.8) {
        const champ = wins.findIndex((w) => w === 2);
        if (champ < 0) return reset();
        dead = true;
        const mine = !two && champ === me;
        finish("battle", two ? 1 : mine ? level + 1 : 0, 0, KIDS[champ].won,
          `${KIDS[0].name} ${wins[0]}, ${KIDS[1].name} ${wins[1]}। ${two ? "बदला लेना है? फिर से खेलो!" : mine ? (level < 2 ? "अब थोड़ा तेज़ कंप्यूटर चुनकर देखो।" : "धाकड़ कंप्यूटर को भी हरा दिया!") : "कूदकर गुब्बारों से बचो और ⚡ पकड़ो।"}`);
      }
      return;
    }
    if (banner && clock > 0.7) banner = "";
    time -= dt;
    if (!two) computer(P[1 - me], P[me], dt);
    for (const p of P) {
      const foe = P[1 - p.i];
      p.cool -= dt; p.hurt -= dt; p.safe -= dt;
      if (p.hurt <= 0) p.vx = ((p.in.r ? 1 : 0) - (p.in.l ? 1 : 0)) * 265;
      const ground = p.y >= FLOOR || p.onPlat;
      if (p.in.u && ground && p.hurt <= 0) { p.vy = -650; p.onPlat = false; beep(300, 0.05); }
      const before = p.y;
      p.vy += 1700 * dt; p.y += p.vy * dt; p.x = Math.max(28, Math.min(772, p.x + p.vx * dt));
      p.onPlat = false;
      if (p.vy >= 0 && p.x > PLAT.l - 12 && p.x < PLAT.r + 12 && before <= PLAT.y + 1 && p.y >= PLAT.y) { p.y = PLAT.y; p.vy = 0; p.onPlat = true; }
      if (p.y >= FLOOR) { p.y = FLOOR; p.vy = 0; }
      if (foe.x !== p.x) p.face = foe.x > p.x ? 1 : -1;
      if (p.in.t && p.cool <= 0 && p.hurt <= 0) toss(p);
    }
    shots = shots.filter((s) => {
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 800 * dt;
      const foe = P[1 - s.from];
      if (Math.abs(s.x - foe.x) < 21 + s.r && s.y > foe.y - 104 - s.r && s.y < foe.y) { if (foe.safe > 0) splash(s.x, s.y, KIDS[s.from].shirt, 6); else hurt(foe, s); return false; }
      if (s.y > FLOOR) { splash(s.x, FLOOR, KIDS[s.from].shirt, 8); return false; }
      return s.x > -30 && s.x < 830;
    });
    nextDrop -= dt;
    if (nextDrop <= 0) { drops.push({ x: rand(80, 720), y: -20, kind: Math.random() < 0.5 ? "❤️" : "⚡", life: 9 }); nextDrop = rand(6, 9); }
    drops = drops.filter((d) => {
      d.life -= dt; d.y = Math.min(FLOOR - 18, d.y + 130 * dt);
      for (const p of P) if (Math.abs(p.x - d.x) < 38 && d.y > p.y - 115 && d.y < p.y + 10) {
        if (d.kind === "⚡") p.power = 3; else p.hp = Math.min(100, p.hp + 20);
        beep(880, 0.15); return false;
      }
      return d.life > 0;
    });
    if (time <= 0 || !P[0].hp || !P[1].hp) endRound();
  }
  function paint() {
    const sky = c.createLinearGradient(0, 0, 0, 400); sky.addColorStop(0, "#40309c"); sky.addColorStop(1, "#ff9a6b");
    c.fillStyle = sky; c.fillRect(0, 0, 800, 450);
    c.fillStyle = "#5b2f86";
    for (const [x, w, h] of [[20, 150, 110], [210, 120, 80], [470, 130, 90], [630, 160, 120]]) { c.beginPath(); c.moveTo(x, FLOOR); c.lineTo(x + 10, FLOOR - h * 0.6); c.lineTo(x + w / 2, FLOOR - h); c.lineTo(x + w - 10, FLOOR - h * 0.6); c.lineTo(x + w, FLOOR); c.fill(); }
    c.strokeStyle = "#2b2870"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 95); c.quadraticCurveTo(200, 150, 400, 95); c.quadraticCurveTo(600, 150, 800, 95); c.stroke();
    for (let i = 0; i <= 20; i++) { const u = (i % 10.001) / 10, x = i * 40; c.fillStyle = ["#ffc53d", "#3ddc97", "#fff8e7", "#ff6b6b"][i % 4]; c.beginPath(); c.arc(x, 95 + 4 * 27.5 * u * (1 - u) + 7, 6, 0, 7); c.fill(); }
    c.fillStyle = "#3a8f4a"; c.fillRect(0, FLOOR, 800, 60); c.fillStyle = "#54b465"; c.fillRect(0, FLOOR, 800, 9);
    c.fillStyle = "#8a5a33"; c.fillRect(PLAT.l, PLAT.y, PLAT.r - PLAT.l, 14); c.fillStyle = "#b57a48"; c.fillRect(PLAT.l, PLAT.y, PLAT.r - PLAT.l, 5);
    c.fillStyle = "#6e4526"; c.fillRect(PLAT.l + 14, PLAT.y + 14, 10, FLOOR - PLAT.y - 14); c.fillRect(PLAT.r - 24, PLAT.y + 14, 10, FLOOR - PLAT.y - 14);
    c.textAlign = "center"; c.textBaseline = "middle"; c.font = "34px sans-serif"; c.fillStyle = "#000";
    drops.forEach((d) => c.fillText(d.kind, d.x, d.y));
    for (const p of P) {
      if (p.power) { c.fillStyle = "rgba(255,197,61,.35)"; c.beginPath(); c.arc(p.x, p.y - 52, 62, 0, 7); c.fill(); }
      drawKid(c, p.i, p.x, p.y, p.face, { walk: Math.abs(p.vx) > 5 ? Math.sin(t * 16) : 0, throwing: p.cool > 0.25, hurt: p.hurt > 0 || p.hp === 0 });
    }
    for (const s of shots) {
      c.fillStyle = KIDS[s.from].shirt; c.beginPath(); c.arc(s.x, s.y, s.r, 0, 7); c.fill();
      c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(s.x - s.r * 0.3, s.y - s.r * 0.35, s.r * 0.28, 0, 7); c.fill();
    }
    for (const b of bits) { c.fillStyle = b.col; c.beginPath(); c.arc(b.x, b.y, 5 * b.life + 1, 0, 7); c.fill(); }
    // ताकत की पट्टी
    for (const p of P) {
      const x = p.i ? 450 : 20;
      c.fillStyle = "#1d1b4b"; c.fillRect(x, 16, 330, 26);
      c.fillStyle = p.hp > 30 ? KIDS[p.i].shirt : "#ff6b6b";
      const w = 322 * p.hp / 100; c.fillRect(p.i ? x + 326 - w : x + 4, 20, w, 18);
      c.fillStyle = "#fff8e7"; c.font = "700 24px 'Baloo 2','Nirmala UI',sans-serif"; c.textAlign = p.i ? "right" : "left"; c.textBaseline = "middle";
      c.fillText(`${KIDS[p.i].name} ${"★".repeat(wins[p.i])}`, p.i ? x + 330 : x, 62);
    }
    bigText(c, Math.max(0, Math.ceil(time)), 400, 44, 34);
    if (banner) bigText(c, banner, 400, 215, 68);
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((now - (last || now)) / 1000, 0.04); last = now;
    step(dt); if (!dead) paint();
  }
  const KEYS = { KeyA: [0, "l"], KeyD: [0, "r"], KeyW: [0, "u"], KeyS: [0, "t"], ArrowLeft: [1, "l"], ArrowRight: [1, "r"], ArrowUp: [1, "u"], ArrowDown: [1, "t"], Space: [1, "t"] };
  const key = (e) => {
    const k = KEYS[e.code]; if (!k || e.ctrlKey || e.metaKey) return;
    e.preventDefault(); P[two ? k[0] : me].in[k[1]] = e.type === "keydown";
  };
  const letGo = () => P.forEach((p) => { p.in = {}; });
  document.addEventListener("keydown", key); document.addEventListener("keyup", key); window.addEventListener("blur", letGo);
  stage.querySelectorAll(".fight-pad button").forEach((b) => {
    const i = +b.parentNode.dataset.p, set = (v) => (e) => { e.preventDefault(); P[i].in[b.dataset.b] = v; };
    b.onpointerdown = set(true);
    b.onpointerup = b.onpointercancel = b.onpointerleave = set(false);
    b.oncontextmenu = (e) => e.preventDefault();
  });
  reset(); cv.scrollIntoView({ block: "nearest" }); raf = requestAnimationFrame(loop);
  return () => {
    dead = true; cancelAnimationFrame(raf); window.removeEventListener("blur", letGo);
    document.removeEventListener("keydown", key); document.removeEventListener("keyup", key);
  };
}

/* ---------- रस्साकशी ---------- */
function rope(stage) {
  let stop = null;
  menu(stage, "🪢 दिमागी रस्साकशी", "हर सही जवाब रस्सी को अपनी तरफ़ खींचता है। हारने वाला कीचड़ में!", [
    { key: "topic", label: "किसके सवाल?", opts: { sum: "फटाफट गणित", know: "GK और साइंस" } }, ...PLAYER_GROUPS
  ], (p) => { stop = tug(stage, p); });
  return () => stop && stop();
}
function tug(stage, opt) {
  const two = opt.players === "2", me = +opt.me, level = +opt.level, GOAL = 5;
  const humans = two ? [0, 1] : [me];
  stage.innerHTML = `<canvas id="rv" width="800" height="250" aria-label="रस्साकशी का मैदान"></canvas>
    <div class="tug ${two ? "two" : ""}">${humans.map((i) => `<div class="panel side" style="--c:${KIDS[i].shirt}" data-p="${i}"><p class="who">${KIDS[i].name}</p><div class="question"></div><div class="options"></div></div>`).join("")}</div>`;
  const c = $("rv").getContext("2d");
  const pool = shuffle(["science", "gk"].flatMap((k) => BANK[k].filter((q) => q[3] < 3)));
  let pos = 0, shown = 0, fall = 0, winner = -1, raf, last = 0, t = 0, n = 0;
  const waits = [];
  const later = (f, ms) => waits.push(setTimeout(f, ms));

  function pull(who) {
    if (winner >= 0) return;
    pos += who ? 1 : -1;
    if (Math.abs(pos) < GOAL) return;
    winner = who; yay();
    stage.querySelectorAll(".option").forEach((b) => { b.disabled = true; });
    later(() => {
      const mine = !two && who === me;
      finish("rope", two ? 1 : mine ? level + 1 : 0, 0, KIDS[who].won,
        two ? "दूसरा सीधे कीचड़ में! फिर से खेलोगे?" : mine ? (level < 2 ? "अब थोड़ा तेज़ कंप्यूटर चुनकर देखो।" : "धाकड़ कंप्यूटर भी कीचड़ में!") : "कोई बात नहीं, अगली बार और तेज़ जवाब दो।");
    }, 1900);
  }
  function ask(i) {
    if (winner >= 0) return;
    const box = stage.querySelector(`[data-p="${i}"]`);
    let q, ans, opts;
    if (opt.topic === "sum") { const [s, a] = makeSum("mix", 0); q = s; ans = String(a); opts = sumOptions(a).map(String); }
    else { const x = pool[n++ % pool.length]; q = x[0]; ans = x[1][0]; opts = shuffle(x[1]); }
    const qBox = box.querySelector(".question"); qBox.textContent = q; qBox.classList.toggle("sum", opt.topic === "sum");
    box.querySelector(".options").innerHTML = opts.map((o) => `<button class="option">${o}</button>`).join("");
    const buttons = [...box.querySelectorAll(".option")];
    buttons.forEach((b) => (b.onclick = () => {
      if (winner >= 0) return;
      const ok = b.textContent === ans;
      buttons.forEach((x) => { x.disabled = true; if (x.textContent === ans) x.classList.add("right"); });
      if (ok) { beep(620); pull(i); } else { b.classList.add("wrong"); oops(); }
      later(() => ask(i), ok ? 350 : 1900);
    }));
  }
  function computer() {
    const slow = opt.topic === "sum" ? 1 : 1.35;
    const [a, b] = [[6500, 9500], [4200, 6500], [2600, 4200]][level];
    later(() => { if (Math.random() < 0.85) pull(1 - me); if (winner < 0) computer(); }, rand(a, b) * slow);
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((now - (last || now)) / 1000, 0.05); last = now; t += dt;
    shown += (pos - shown) * Math.min(1, dt * 5);
    if (winner >= 0) fall = Math.min(1, fall + dt * 1.6);
    c.fillStyle = "#7cc8f0"; c.fillRect(0, 0, 800, 250); c.fillStyle = "#54b465"; c.fillRect(0, 190, 800, 60);
    c.fillStyle = "#6e4526"; c.beginPath(); c.ellipse(400, 216, 95, 20, 0, 0, 7); c.fill();
    const shift = shown * 24;
    c.strokeStyle = "#c89b5a"; c.lineWidth = 7;
    const ax = 230 + shift, bx = 570 + shift;
    if (winner < 0) { c.beginPath(); c.moveTo(ax - 40, 150); c.lineTo(bx + 40, 150); c.stroke(); }
    c.fillStyle = "#e53935"; c.beginPath(); c.moveTo(400 + shift, 150); c.lineTo(414 + shift, 182); c.lineTo(386 + shift, 182); c.fill();
    [ax, bx].forEach((x, i) => {
      const lost = winner >= 0 && winner !== i, dirn = i ? -1 : 1;
      drawKid(c, i, lost ? x + (400 - x) * fall : x, 208 + (lost ? 14 * fall : 0), dirn,
        { size: 1.25, pull: winner < 0, throwing: winner === i, lean: lost ? 1.4 * fall : winner < 0 ? -0.16 + Math.sin(t * 5 + i) * 0.03 : 0, hurt: lost });
    });
    for (let i = -GOAL; i <= GOAL; i++) { c.fillStyle = i === pos ? "#ffc53d" : i < 0 ? KIDS[0].shirt : i > 0 ? KIDS[1].shirt : "#fff8e7"; c.beginPath(); c.arc(400 + i * 34, 26, i === pos ? 13 : 8, 0, 7); c.fill(); }
    if (winner >= 0) bigText(c, KIDS[winner].won, 400, 95, 56);
  }
  humans.forEach(ask);
  if (!two) computer();
  raf = requestAnimationFrame(loop);
  return () => { winner = winner < 0 ? 9 : winner; cancelAnimationFrame(raf); waits.forEach(clearTimeout); };
}
