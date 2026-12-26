"use strict";

/* ---------- Small helpers ---------- */
const $ = (id) => document.getElementById(id);
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const starText = (n) => "★".repeat(n) + "☆".repeat(3 - n);

/* Scores stay in this browser and are never sent anywhere */
const KEY = "parth-mela";
let save = {};
try { save = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { save = {}; }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode */ } };
const slot = (id) => (save[id] = save[id] || { stars: 0, best: 0 });

let audio;
function beep(freq, len = 0.12, type = "triangle") {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.12, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + len);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + len);
  } catch { /* the game still works without sound */ }
}
const yay = () => [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, 0.18), i * 90));
const oops = () => beep(160, 0.25, "sawtooth");

/* ---------- Home ---------- */
const GAMES = [
  { id: "ladder", zone: "brain", icon: "🪜", name: "Knowledge Ladder", about: "Climb 12 questions, win 1 crore coins", c: "#d99a00", start: ladder },
  { id: "quiz", zone: "brain", icon: "🧠", name: "Brain Quiz", about: "GK, science or maths: pick your topic", c: "#2f8fe8", start: quiz },
  { id: "truth", zone: "brain", icon: "🕵️", name: "True or False", about: "Catch the fake fact in 9 seconds", c: "#e8467c", start: truth },
  { id: "match", zone: "brain", icon: "🧩", name: "Match It", about: "Capitals, scientists, fractions and more", c: "#1fae6b", start: match },
  { id: "maths", zone: "brain", icon: "⚡", name: "Maths Storm", about: "How many sums in 60 seconds?", c: "#ff8a1f", start: maths },
  { id: "memory", zone: "brain", icon: "🃏", name: "Memory Cards", about: "Remember where each card was", c: "#9a4fe0", start: memory },
  { id: "cricket", zone: "fun", icon: "🏏", name: "Hit a Six", about: "Time your swing and chase the target", c: "#e8467c", start: cricket },
  { id: "snake", zone: "fun", icon: "🐍", name: "Hungry Snake", about: "Eat mangoes, don't bite your tail", c: "#1fae6b", start: snake },
  { id: "draw", zone: "fun", icon: "🎨", name: "Colour Master", about: "Draw a funny challenge", c: "#d99a00", start: draw }
];
const DAILY = { id: "daily", icon: "📅", name: "Today's Challenge", start: daily };

function showHome() {
  const total = GAMES.reduce((s, g) => s + slot(g.id).stars, 0), max = GAMES.length * 3;
  $("totalStars").textContent = `${total} / ${max}`;
  $("rank").textContent = total === max ? "🏆 Champion!" : total >= max * 0.66 ? "Expert" : total >= max * 0.33 ? "Player" : "";
  const played = save.daily && save.daily.day === dayKey(), streak = dailyStreak();
  $("dailyText").textContent = (played ? "Done for today. Come back tomorrow!" : "5 new questions, one try a day") + (streak ? ` 🔥 ${streak}-day streak` : "");
  const stars = (g) => `<span class="stars" aria-label="${slot(g.id).stars} stars">${starText(slot(g.id).stars)}</span>`;
  for (const zone of ["brain", "fun"]) $(zone).innerHTML = GAMES.filter((g) => g.zone === zone).map((g) => `
    <a class="stall" href="#${g.id}" style="--c:${g.c}">
      <div class="awning"></div>
      <div class="stall-body">
        <span class="stall-icon" aria-hidden="true">${g.icon}</span>
        <h3>${g.name}</h3><p>${g.about}</p>
        ${stars(g)}
      </div>
    </a>`).join("");
}

let cleanup = null;
function open(g) {
  if (cleanup) cleanup();
  cleanup = null;
  const stage = $("stage");
  stage.innerHTML = "";
  $("gameTitle").textContent = `${g.icon} ${g.name}`;
  $("gameStars").textContent = g.id === "daily" ? "" : starText(slot(g.id).stars);
  cleanup = g.start(stage) || null;
}
function route() {
  if (cleanup) cleanup();
  cleanup = null;
  const g = [...GAMES, DAILY].find((x) => "#" + x.id === location.hash);
  $("home").hidden = !!g;
  $("game").hidden = !g;
  if (g) open(g); else showHome();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

/* Game over: save the stars and show the result */
function finish(id, stars, score, title, detail) {
  if (cleanup) cleanup();
  cleanup = null;
  const s = slot(id);
  const record = score > s.best;
  s.stars = Math.max(s.stars, stars);
  s.best = Math.max(s.best, score);
  store();
  $("gameStars").textContent = starText(s.stars);
  if (stars >= 2) yay();
  $("stage").innerHTML = `
    <div class="panel">
      <span class="stars">${starText(stars)}</span>
      <p class="big">${title}</p>
      <p>${detail}</p>
      ${record ? "<p>🎉 New record!</p>" : ""}
      <div class="row"><button class="btn" id="again">Play again</button><a class="btn plain" href="#">All games</a></div>
    </div>`;
  $("again").onclick = () => open(GAMES.find((g) => g.id === id));
}

/* ---------- Cricket ---------- */
function cricket(stage) {
  const me = slot("cricket");
  const target = Math.min(20 + (me.wins || 0) * 3, 44);
  stage.innerHTML = `
    <div class="hud"><span id="cRuns"></span><span id="cBalls"></span><span id="cWkts"></span></div>
    <canvas id="cv" width="720" height="400" aria-label="Cricket ground"></canvas>
    <div class="row"><button class="btn" id="hit">🏏 Hit!</button></div>
    <p class="hint">Hit when the ball is in the yellow circle. You can also press Space or tap the ground.</p>`;
  const cv = $("cv"), c = cv.getContext("2d");
  const HITX = 170, GROUND = 320;
  let runs = 0, balls = 12, wkts = 3, state = "wait", clock = 0, speed = 0, x = 0;
  let swung = -1, msg = `Target ${target}`, shot = null, last = 0, raf, over = false;

  const hud = () => {
    $("cRuns").textContent = `Runs ${runs} / ${target}`;
    $("cBalls").textContent = `Balls left ${balls}`;
    $("cWkts").textContent = "❤️".repeat(wkts) || "Out";
  };
  const ballY = (px) => {
    if (px > 330) { const t = (620 - px) / 290; return 190 + (GROUND - 198) * t * t; }
    const t = (330 - px) / 160; return GROUND - 8 - 62 * Math.sin(Math.min(t, 1.6) * Math.PI / 2.4);
  };
  function settle(r, text) {
    runs += r; balls--; msg = text; state = "after"; clock = 0; hud();
  }
  function swing() {
    if (over || state !== "ball" || swung >= 0) return;
    swung = 0;
    const off = Math.abs(x - HITX) / speed * 1000; // timing error in milliseconds
    const r = off < 38 ? 6 : off < 75 ? 4 : off < 115 ? 2 : off < 150 ? 1 : 0;
    if (!r) { msg = x > HITX ? "Too early!" : "Too late!"; return; }
    shot = { x, y: ballY(x), vx: 250 + r * 70, vy: -120 - r * 75 };
    beep(300 + r * 80, 0.1, "square");
    if (r === 6) yay();
    settle(r, r === 6 ? "SIX!" : r === 4 ? "FOUR!" : `${r} run${r > 1 ? "s" : ""}`);
  }
  function step(dt) {
    clock += dt;
    if (swung >= 0) swung += dt;
    if (state === "wait" && clock > 1) {
      state = "ball"; x = 620; swung = -1; shot = null; msg = "";
      speed = rand(330, 330 + 25 * (12 - balls));
    } else if (state === "ball") {
      x -= speed * dt;
      if (x < 78) {
        if (Math.random() < 0.6) { wkts--; oops(); settle(0, "Bowled! 😮"); }
        else settle(0, msg || "Phew, safe!");
      }
    } else if (state === "after") {
      if (shot) { shot.x += shot.vx * dt; shot.y += shot.vy * dt; shot.vy += 420 * dt; }
      if (clock > 1.3) {
        if (runs >= target || !balls || !wkts) {
          over = true;
          const won = runs >= target;
          if (won) { me.wins = (me.wins || 0) + 1; }
          const stars = won ? 3 : runs >= target * 0.6 ? 2 : runs >= target * 0.25 ? 1 : 0;
          finish("cricket", stars, runs, won ? "You won! 🏆" : `You scored ${runs}`,
            won ? `Target reached! Balls left: ${balls}. The next target will be a little higher.` : `The target was ${target}. Wait for the ball to reach the yellow circle, then hit.`);
          return;
        }
        state = "wait"; clock = 0;
      }
    }
  }
  function person(px, col) {
    c.fillStyle = "#c98d5e"; c.beginPath(); c.arc(px, 205, 17, 0, 7); c.fill();
    c.fillStyle = col; c.beginPath(); c.arc(px, 200, 18, Math.PI, 0); c.fill();
    c.fillRect(px - 15, 224, 30, 52);
    c.fillStyle = "#f4f4f4"; c.fillRect(px - 14, 276, 11, 44); c.fillRect(px + 3, 276, 11, 44);
  }
  function paint() {
    c.fillStyle = "#7cc8f0"; c.fillRect(0, 0, 720, 400);
    c.fillStyle = "#4a4796"; c.fillRect(0, 130, 720, 60);
    for (let i = 0; i < 90; i++) { c.fillStyle = ["#ffc53d", "#ff8a1f", "#fff8e7", "#e8467c"][i % 4]; c.beginPath(); c.arc(8 + (i % 45) * 16, 148 + (i > 44 ? 24 : 0), 5, 0, 7); c.fill(); }
    c.fillStyle = "#3fa652"; c.fillRect(0, 190, 720, 210);
    c.fillStyle = "#d9b77e"; c.fillRect(50, GROUND - 6, 640, 34);
    c.fillStyle = "#fff"; for (let i = 0; i < 3; i++) c.fillRect(70 + i * 7, 262, 4, 58);
    c.lineWidth = 5; c.strokeStyle = "#ffc53d"; c.beginPath(); c.arc(HITX, ballY(HITX), 26, 0, 7); c.stroke();
    person(118, "#1f5fd0"); person(640, "#d13469");
    c.save(); c.translate(130, 240);
    const a = swung >= 0 ? Math.max(-1.5, 0.35 - swung * 14) : 0.35;
    c.rotate(a); c.fillStyle = "#e9c48a"; c.fillRect(0, 0, 13, 66); c.fillStyle = "#333"; c.fillRect(3, -14, 7, 16); c.restore();
    const b = shot || (state === "ball" ? { x, y: ballY(x) } : null);
    if (b) { c.fillStyle = "#c81e1e"; c.beginPath(); c.arc(b.x, b.y, 10, 0, 7); c.fill(); }
    if (msg) {
      c.font = "800 52px 'Baloo 2','Nirmala UI',sans-serif"; c.textAlign = "center"; c.lineJoin = "round";
      c.lineWidth = 10; c.strokeStyle = "#1d1b4b"; c.strokeText(msg, 360, 80); c.fillStyle = "#fff8e7"; c.fillText(msg, 360, 80);
    }
  }
  function loop(t) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((t - (last || t)) / 1000, 0.05); last = t;
    step(dt);
    if (!over) paint();
  }
  const onKey = (e) => { if (e.code === "Space") { e.preventDefault(); if (!e.repeat) swing(); } };
  $("hit").onpointerdown = swing; cv.onpointerdown = swing;
  document.addEventListener("keydown", onKey);
  hud(); raf = requestAnimationFrame(loop);
  return () => { over = true; cancelAnimationFrame(raf); document.removeEventListener("keydown", onKey); };
}

/* ---------- Maths ---------- */
function makeSum(kind, level) {
  const k = kind === "mix" ? ["add", "table", "div"][rand(0, 2)] : kind;
  if (k === "add") {
    const top = [30, 100, 500][level];
    const a = rand(top / 5, top), b = rand(top / 10, top);
    return Math.random() < 0.5 ? [`${a} + ${b}`, a + b] : [`${Math.max(a, b)} − ${Math.min(a, b)}`, Math.abs(a - b)];
  }
  const a = rand(2, [6, 10, 15][level]), b = rand(2, 10);
  return k === "table" ? [`${a} × ${b}`, a * b] : [`${a * b} ÷ ${a}`, b];
}
function sumOptions(ans) {
  const opts = new Set([ans]), near = [1, -1, 2, -2, 10, -10, 3, -3, 5];
  while (opts.size < 4) { const n = ans + near[rand(0, near.length - 1)]; if (n >= 0) opts.add(n); }
  return shuffle([...opts]);
}
function maths(stage) {
  const KINDS = { mix: "Mix", add: "Add and subtract", table: "Times tables", div: "Division" };
  stage.innerHTML = `<div class="panel"><p class="big">What will you play?</p><p>Keep getting them right and the sums get harder, but give more points.</p>
    <div class="row">${Object.entries(KINDS).map(([k, v]) => `<button class="btn" data-k="${k}">${v}</button>`).join("")}</div></div>`;
  let tick, wait;
  stage.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => play(b.dataset.k)));

  function play(kind) {
    let score = 0, streak = 0, right = 0;
    const end = Date.now() + 60000;
    stage.innerHTML = `<div class="hud"><span id="mScore">Points 0</span><span id="mStreak"></span></div>
      <div class="timer"><i id="mTime"></i></div>
      <div class="panel"><div class="question sum" id="mQ" aria-live="polite"></div><div class="options" id="mO"></div></div>`;
    const ask = () => {
      const level = Math.min(2, Math.floor(streak / 5));
      const [q, ans] = makeSum(kind, level);
      $("mQ").textContent = q;
      $("mO").innerHTML = sumOptions(ans).map((n) => `<button class="option">${n}</button>`).join("");
      const buttons = [...$("mO").children];
      buttons.forEach((b) => (b.onclick = () => {
        buttons.forEach((x) => { x.disabled = true; if (+x.textContent === ans) x.classList.add("right"); });
        const ok = +b.textContent === ans;
        if (ok) { score += level + 1; streak++; right++; beep(500 + Math.min(streak, 12) * 40); }
        else { b.classList.add("wrong"); streak = 0; oops(); }
        $("mScore").textContent = `Points ${score}`;
        $("mStreak").textContent = streak >= 3 ? `🔥 ${streak} in a row` : "";
        wait = setTimeout(ask, ok ? 250 : 1200);
      }));
    };
    tick = setInterval(() => {
      const left = Math.max(0, end - Date.now());
      $("mTime").style.transform = `scaleX(${left / 60000})`;
      if (!left) finish("maths", score >= 25 ? 3 : score >= 14 ? 2 : score >= 5 ? 1 : 0, score, `${score} points`,
        `Correct answers: ${right}. You need 25 points for 3 stars.`);
    }, 100);
    ask();
  }
  return () => { clearInterval(tick); clearTimeout(wait); };
}

/* ---------- Snake ---------- */
function snake(stage) {
  stage.innerHTML = `<div class="hud"><span id="sScore">Mangoes 0</span><span>Best ${slot("snake").best}</span></div>
    <canvas id="sv" width="680" height="520" aria-label="Snake board"></canvas>
    <div class="pad"><i></i><button data-d="0,-1" aria-label="Up">▲</button><i></i>
      <button data-d="-1,0" aria-label="Left">◀</button><button data-d="0,1" aria-label="Down">▼</button><button data-d="1,0" aria-label="Right">▶</button></div>
    <p class="hint">Press the arrows or swipe on the board. You can go through the walls!</p>`;
  const W = 17, H = 13, S = 40, cv = $("sv"), c = cv.getContext("2d");
  let body = [[5, 6], [4, 6], [3, 6]], dir = [1, 0], turns = [], food, score = 0, timer, started = false, touch = null;
  const at = (p, q) => p[0] === q[0] && p[1] === q[1];
  const place = () => { do food = [rand(0, W - 1), rand(0, H - 1)]; while (body.some((p) => at(p, food))); };
  function turn(d) {
    const cur = turns[turns.length - 1] || dir;
    if (d[0] !== -cur[0] || d[1] !== -cur[1]) { if (turns.length < 3) turns.push(d); }
    if (!started) { started = true; paint(); timer = setTimeout(move, 150); }
  }
  function paint() {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { c.fillStyle = (x + y) % 2 ? "#a7dc6c" : "#b6e67e"; c.fillRect(x * S, y * S, S, S); }
    c.font = "32px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("🥭", food[0] * S + S / 2, food[1] * S + S / 2 + 2);
    body.forEach((p, i) => { c.fillStyle = i ? (i % 2 ? "#6a3fd1" : "#7f55e6") : "#4b24a8"; c.beginPath(); c.arc(p[0] * S + 20, p[1] * S + 20, i ? 18 : 20, 0, 7); c.fill(); });
    const [hx, hy] = body[0], [dx, dy] = dir;
    for (const s of [-1, 1]) {
      const ex = hx * S + 20 + dx * 6 + dy * s * 8, ey = hy * S + 20 + dy * 6 + dx * s * 8;
      c.fillStyle = "#fff"; c.beginPath(); c.arc(ex, ey, 6, 0, 7); c.fill();
      c.fillStyle = "#111"; c.beginPath(); c.arc(ex + dx * 2, ey + dy * 2, 3, 0, 7); c.fill();
    }
    if (!started) { c.fillStyle = "#1d1b4b"; c.font = "800 38px 'Baloo 2','Nirmala UI',sans-serif"; c.fillText("Press any arrow", 340, 130); }
  }
  function move() {
    dir = turns.shift() || dir;
    const head = [(body[0][0] + dir[0] + W) % W, (body[0][1] + dir[1] + H) % H];
    const eats = at(head, food);
    if (!eats) body.pop();
    if (body.some((p) => at(p, head))) {
      oops();
      finish("snake", score >= 20 ? 3 : score >= 10 ? 2 : score >= 4 ? 1 : 0, score, `Mangoes eaten: ${score}`, "You bit your own tail! You need 20 mangoes for 3 stars.");
      return;
    }
    body.unshift(head);
    if (eats) { score++; beep(620); $("sScore").textContent = `Mangoes ${score}`; place(); }
    paint();
    timer = setTimeout(move, Math.max(80, 170 - score * 4));
  }
  const KEYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  const onKey = (e) => { if (KEYS[e.key]) { e.preventDefault(); if (!e.repeat) turn(KEYS[e.key]); } };
  document.addEventListener("keydown", onKey);
  stage.querySelectorAll("[data-d]").forEach((b) => {
    const d = b.dataset.d.split(",").map(Number);
    b.onclick = () => turn(d);
  });
  cv.onpointerdown = (e) => { touch = [e.clientX, e.clientY]; };
  cv.onpointermove = (e) => {
    if (!touch) return;
    const dx = e.clientX - touch[0], dy = e.clientY - touch[1];
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
    touch = [e.clientX, e.clientY];
  };
  cv.onpointerup = cv.onpointercancel = () => { touch = null; };
  place(); paint();
  return () => { clearTimeout(timer); document.removeEventListener("keydown", onKey); };
}

/* ---------- Memory ---------- */
function memory(stage) {
  const pics = shuffle(["🚀", "🦖", "🏏", "🍕", "🐯", "⚽", "🎸", "🦄", "🤖", "🐙", "🥭", "🚂"]).slice(0, 8);
  const deck = shuffle([...pics, ...pics]);
  let up = [], moves = 0, found = 0, wait;
  stage.innerHTML = `<div class="hud"><span id="mvs">Moves 0</span><span id="fnd">Pairs 0 / 8</span></div>
    <div class="cards">${deck.map((p, i) => `<button class="card" aria-label="Card ${i + 1}"><span>${p}</span></button>`).join("")}</div>
    <p class="hint">Turn over two cards. If they match, the pair is yours!</p>`;
  const cards = [...stage.querySelectorAll(".card")];
  cards.forEach((card, i) => (card.onclick = () => {
    if (up.length === 2 || card.classList.contains("open")) return;
    card.classList.add("open"); card.setAttribute("aria-label", deck[i]); up.push(i); beep(440, 0.06);
    if (up.length < 2) return;
    $("mvs").textContent = `Moves ${++moves}`;
    const [a, b] = up;
    if (deck[a] === deck[b]) {
      cards[a].classList.add("done"); cards[b].classList.add("done"); up = []; beep(700, 0.2);
      $("fnd").textContent = `Pairs ${++found} / 8`;
      if (found === 8) wait = setTimeout(() => finish("memory", moves <= 13 ? 3 : moves <= 19 ? 2 : 1, 100 - moves,
        `Done in ${moves} moves!`, "Finish in 13 moves or fewer for 3 stars."), 700);
    } else {
      wait = setTimeout(() => {
        for (const k of [a, b]) { cards[k].classList.remove("open"); cards[k].setAttribute("aria-label", `Card ${k + 1}`); }
        up = [];
      }, 850);
    }
  }));
  return () => clearTimeout(wait);
}

/* ---------- Drawing ---------- */
function draw(stage) {
  const IDEAS = ["a flying bicycle", "a cricket match on the Moon", "a friendly alien with 10 eyes", "a school under the sea", "a dinosaur wearing glasses", "a mountain of ice cream", "your very own superhero", "a robot doing homework", "a house on the clouds", "an elephant on a skateboard"];
  const COLORS = ["#1b1b1b", "#e53935", "#ff8a1f", "#ffd21f", "#2faa55", "#2f8fe8", "#8e44d6", "#f06ba8", "#8a5a33", "#ffffff"];
  const NAMES = ["Black", "Red", "Orange", "Yellow", "Green", "Blue", "Purple", "Pink", "Brown", "Eraser"];
  stage.innerHTML = `<div class="hud"><span id="idea"></span><button class="btn small plain" id="newIdea">New idea</button></div>
    <canvas id="dv" width="960" height="680" aria-label="Drawing area"></canvas>
    <div class="row">${COLORS.map((c, i) => `<button class="swatch" style="background:${c}" data-c="${c}" aria-label="${NAMES[i]}" title="${NAMES[i]}" aria-pressed="${i === 0}"></button>`).join("")}</div>
    <div class="row"><label>Brush size <input type="range" id="size" min="4" max="60" value="12"></label>
      <button class="btn plain" id="undo">Undo</button><button class="btn plain" id="clear">Clear all</button><button class="btn" id="keep">Save picture</button></div>
    <p class="hint" id="dMsg">White works as an eraser. Get a star for every picture you save!</p>`;
  const cv = $("dv"), c = cv.getContext("2d");
  let color = COLORS[0], pen = null, dirty = false;
  const history = [];
  const blank = () => { c.fillStyle = "#fff"; c.fillRect(0, 0, 960, 680); };
  const remember = () => { history.push(c.getImageData(0, 0, 960, 680)); if (history.length > 12) history.shift(); };
  const idea = () => {
    const old = $("idea").textContent;
    let t; do t = "Draw " + IDEAS[rand(0, IDEAS.length - 1)]; while (t === old);
    $("idea").textContent = t;
  };
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 960 / r.width, (e.clientY - r.top) * 680 / r.height]; };
  const line = (a, b) => { c.strokeStyle = color; c.lineWidth = +$("size").value; c.lineCap = "round"; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
  cv.onpointerdown = (e) => {
    if (pen) return;
    remember(); pen = { id: e.pointerId, p: pos(e) }; dirty = true; line(pen.p, pen.p);
    try { cv.setPointerCapture(e.pointerId); } catch { /* fine without capture */ }
  };
  cv.onpointermove = (e) => { if (pen && pen.id === e.pointerId) { const p = pos(e); line(pen.p, p); pen.p = p; } };
  cv.onpointerup = cv.onpointercancel = (e) => { if (pen && pen.id === e.pointerId) pen = null; };
  stage.querySelectorAll(".swatch").forEach((b) => (b.onclick = () => {
    color = b.dataset.c;
    stage.querySelectorAll(".swatch").forEach((x) => x.setAttribute("aria-pressed", x === b));
  }));
  $("newIdea").onclick = idea;
  $("undo").onclick = () => { const h = history.pop(); if (h) c.putImageData(h, 0, 0); };
  $("clear").onclick = () => { remember(); blank(); dirty = false; };
  $("keep").onclick = () => {
    if (!dirty) { $("dMsg").textContent = "Draw something new first, then save!"; return; }
    const a = document.createElement("a");
    a.href = cv.toDataURL("image/png"); a.download = "parth-drawing.png"; a.click();
    const s = slot("draw");
    s.best++; s.stars = Math.min(3, s.best); dirty = false; store(); yay();
    $("gameStars").textContent = starText(s.stars);
    $("dMsg").textContent = "Wow! Your picture is saved in Downloads.";
  };
  blank(); idea();
}

/* ---------- Start ---------- */
$("wheelSpin").innerHTML = `<circle cx="120" cy="115" r="92" fill="none" stroke="#ffc53d" stroke-width="5"/>` +
  Array.from({ length: 8 }, (_, i) => {
    const a = i * Math.PI / 4, x = 120 + 92 * Math.cos(a), y = 115 + 92 * Math.sin(a);
    return `<path d="M120 115 ${x} ${y}" stroke="#8f8bd8" stroke-width="3"/><circle cx="${x}" cy="${y}" r="15" fill="${["#e8467c", "#ff8a1f", "#1fae6b", "#2f8fe8"][i % 4]}"/>`;
  }).join("");
route();
