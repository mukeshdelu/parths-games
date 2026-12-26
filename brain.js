"use strict";
/* Brain games: quiz, ladder, true or false, match, daily challenge */

const TOPICS = { gk: "🌍 General knowledge", science: "🔬 Science", maths: "➗ Maths" };

/* New questions first: seen ones return only when the rest run out */
function freshQuestions(topics, count, level) {
  const seen = (save.seen = save.seen || {});
  const pool = topics.flatMap((k) => BANK[k].filter((q) => !level || q[3] === level));
  let left = pool.filter((q) => !seen[q[0]]);
  if (left.length < count) { pool.forEach((q) => delete seen[q[0]]); left = pool; }
  return shuffle(left).slice(0, count);
}
const markSeen = (q) => { save.seen = save.seen || {}; save.seen[q[0]] = 1; store(); };

/* Show one question; done(wasRight) runs when Next is pressed */
function showQuestion(stage, head, q, nextText, done, extra = "") {
  const [text, answers, fact] = q;
  stage.innerHTML = `<div class="hud">${head}</div>${extra}
    <div class="panel"><div class="question">${text}</div>
    <div class="options">${shuffle(answers).map((a) => `<button class="option">${a}</button>`).join("")}</div>
    <p class="fact" aria-live="polite"></p>
    <button class="btn" id="next" style="visibility:hidden">${nextText}</button></div>`;
  const buttons = [...stage.querySelectorAll(".option")];
  buttons.forEach((b) => (b.onclick = () => {
    const ok = b.textContent === answers[0];
    buttons.forEach((x) => { x.disabled = true; if (x.textContent === answers[0]) x.classList.add("right"); });
    if (ok) beep(660); else { b.classList.add("wrong"); oops(); }
    markSeen(q);
    stage.querySelector(".fact").textContent = (ok ? "Well done! " : "Good try. ") + fact;
    stage.querySelectorAll(".help button").forEach((x) => { x.disabled = true; });
    $("next").style.visibility = "visible"; $("next").focus({ preventScroll: true });
    $("next").onclick = () => done(ok);
  }));
}

/* ---------- Quiz ---------- */
function quiz(stage) {
  stage.innerHTML = `<div class="panel"><p class="big">Pick a topic</p><p>10 questions, with a fun fact after each answer.</p>
    <div class="row">${Object.entries({ ...TOPICS, all: "🎲 Mix" }).map(([k, v]) => `<button class="btn" data-k="${k}">${v}</button>`).join("")}</div></div>`;
  stage.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => {
    const list = freshQuestions(b.dataset.k === "all" ? Object.keys(TOPICS) : [b.dataset.k], 10);
    let n = 0, score = 0;
    const ask = () => showQuestion(stage, `<span>Question ${n + 1} / 10</span><span>Correct ${score}</span>`, list[n], n === 9 ? "See result" : "Next question", (ok) => {
      if (ok) score++;
      if (++n < 10) return ask();
      finish("quiz", score >= 9 ? 3 : score >= 6 ? 2 : score >= 3 ? 1 : 0, score, `${score} out of 10`,
        score === 10 ? "Not a single mistake!" : "You will get new questions next time. Get 9 right for 3 stars.");
    });
    ask();
  }));
}

/* ---------- Knowledge Ladder ---------- */
function ladder(stage) {
  const COINS = [100, 200, 500, 1000, 5000, 10000, 25000, 50000, 100000, 500000, 2500000, 10000000];
  const money = (n) => (n >= 10000000 ? "1 crore" : n >= 100000 ? `${n / 100000} lakh` : n.toLocaleString("en-IN")) + " coins";
  const all = Object.keys(TOPICS);
  // 4 questions from each level, plus 1 spare for the swap
  const sets = [1, 2, 3].map((lv) => freshQuestions(all, 5, lv));
  const help = { half: true, swap: true, friend: true };
  let n = 0;
  const end = (steps, title, detail) => finish("ladder", steps >= 12 ? 3 : steps >= 8 ? 2 : steps >= 4 ? 1 : 0, steps, title, detail);

  function ask() {
    const lv = Math.floor(n / 4), q = sets[lv][n % 4];
    const steps = `<div class="ladder" aria-hidden="true">${COINS.map((_, i) => `<i class="${i < n ? "done" : i === n ? "now" : ""} ${i % 4 === 3 ? "safe" : ""}"></i>`).join("")}</div>
      <div class="row help"><button class="chip" data-h="half">50-50</button><button class="chip" data-h="swap">Swap question</button><button class="chip" data-h="friend">Ask a friend</button>${n ? `<button class="chip" data-h="quit">Stop here</button>` : ""}</div>`;
    showQuestion(stage, `<span>Step ${n + 1} / 12</span><span>${money(COINS[n])}</span>`, q, "Climb on", (ok) => {
      if (!ok) {
        const safe = Math.floor(n / 4) * 4;
        return end(safe, safe ? money(COINS[safe - 1]) : "You slipped!", safe ? "You keep the coins from your last safe step!" : "Climb the first 4 steps and your coins are safe.");
      }
      if (++n === 12) return end(12, "1 crore coins! 👑", "You climbed all 12 steps! You are the king of knowledge.");
      ask();
    }, steps);
    stage.querySelectorAll("[data-h]").forEach((b) => {
      const h = b.dataset.h;
      if (h === "quit") { b.onclick = () => end(n, money(COINS[n - 1]), `Smart move! Steps climbed: ${n}.`); return; }
      b.disabled = !help[h];
      b.onclick = () => {
        help[h] = false; b.disabled = true;
        const wrong = shuffle([...stage.querySelectorAll(".option")].filter((x) => x.textContent !== q[1][0]));
        if (h === "swap") { sets[lv][n % 4] = sets[lv][4]; ask(); }
        if (h === "half") wrong.slice(0, 2).forEach((x) => { x.disabled = true; x.style.opacity = 0.15; });
        if (h === "friend") {
          const guess = Math.random() < 0.85 ? q[1][0] : wrong.find((x) => !x.disabled).textContent;
          stage.querySelector(".fact").textContent = `Your friend says: "I think it is ${guess}, but I'm not sure."`;
        }
      };
    });
  }
  stage.innerHTML = `<div class="panel"><p class="big">🪜 Climb to 1 crore coins!</p><p>12 questions that get harder as you climb. One mistake ends the game, but every 4th step is safe. You have three helps, and each works only once.</p><div class="row"><button class="btn" id="go">Start climbing</button></div></div>`;
  $("go").onclick = ask;
}

/* ---------- True or False ---------- */
function truth(stage) {
  const list = shuffle(FACTS), LIMIT = 9000;
  let n = 0, score = 0, lives = 3, timer;
  const over = () => finish("truth", score >= 22 ? 3 : score >= 13 ? 2 : score >= 6 ? 1 : 0, score, `You got ${score} right`,
    lives ? "You finished every single one!" : "Get 22 right for 3 stars.");
  function ask() {
    if (!lives || n >= list.length) return over();
    const [text, truthy, why] = list[n++];
    const end = Date.now() + LIMIT;
    stage.innerHTML = `<div class="hud"><span>Correct ${score}</span><span>${"❤️".repeat(lives)}</span></div>
      <div class="timer"><i></i></div>
      <div class="panel"><div class="question">${text}</div>
      <div class="options"><button class="option yes">👍 True</button><button class="option no">👎 False</button></div>
      <p class="fact" aria-live="polite"></p><button class="btn" id="next" style="visibility:hidden">Next</button></div>`;
    const bar = stage.querySelector(".timer i"), yes = stage.querySelector(".yes"), no = stage.querySelector(".no");
    const answer = (said) => {
      clearInterval(timer);
      yes.disabled = no.disabled = true;
      (truthy ? yes : no).classList.add("right");
      if (said === truthy) { score++; beep(660); timer = setTimeout(ask, 600); return; }
      lives--; oops();
      if (said !== null) (said ? yes : no).classList.add("wrong");
      stage.querySelector(".fact").textContent = (said === null ? "Time's up! " : "") + why;
      $("next").style.visibility = "visible"; $("next").focus({ preventScroll: true }); $("next").onclick = ask;
    };
    yes.onclick = () => answer(true); no.onclick = () => answer(false);
    timer = setInterval(() => {
      const left = Math.max(0, end - Date.now());
      bar.style.transform = `scaleX(${left / LIMIT})`;
      if (!left) answer(null);
    }, 100);
  }
  stage.innerHTML = `<div class="panel"><p class="big">🕵️ Catch the fake facts!</p><p>You get 9 seconds for each one. 3 mistakes and the game is over.</p><div class="row"><button class="btn" id="go">Start</button></div></div>`;
  $("go").onclick = ask;
  return () => { clearInterval(timer); clearTimeout(timer); };
}

/* ---------- Match It ---------- */
function match(stage) {
  const rounds = shuffle(PAIRS).slice(0, 3);
  let r = 0, miss = 0, wait;
  function play() {
    const [name, pairs] = rounds[r], use = shuffle(pairs).slice(0, 5);
    let chosen = null, done = 0;
    const col = (side) => shuffle(use.map((_, i) => i)).map((i) => `<button class="option" data-s="${side}" data-i="${i}">${use[i][side]}</button>`).join("");
    stage.innerHTML = `<div class="hud"><span>Round ${r + 1} / 3</span><span id="miss">Mistakes ${miss}</span></div>
      <div class="panel"><p class="big">${name}</p><div class="match"><div>${col(0)}</div><div>${col(1)}</div></div></div>
      <p class="hint">Pick one on one side, then its partner on the other side.</p>`;
    stage.querySelectorAll(".option").forEach((b) => (b.onclick = () => {
      if (!chosen || chosen.dataset.s === b.dataset.s) {
        if (chosen) chosen.classList.remove("picked");
        chosen = chosen === b ? null : b;
        if (chosen) { b.classList.add("picked"); beep(440, 0.05); }
        return;
      }
      const a = chosen; chosen = null; a.classList.remove("picked");
      if (a.dataset.i === b.dataset.i) {
        [a, b].forEach((x) => { x.classList.add("right"); x.disabled = true; }); beep(700, 0.15);
        if (++done === 5) wait = setTimeout(() => {
          if (++r < 3) return play();
          finish("match", miss <= 1 ? 3 : miss <= 4 ? 2 : 1, Math.max(0, 20 - miss), miss ? `Done! Mistakes: ${miss}` : "Not a single mistake!", "Make no more than 1 mistake for 3 stars.");
        }, 900);
      } else {
        miss++; $("miss").textContent = `Mistakes ${miss}`; oops();
        [a, b].forEach((x) => { x.classList.add("wrong"); setTimeout(() => x.classList.remove("wrong"), 450); });
      }
    }));
  }
  play();
  return () => clearTimeout(wait);
}

/* ---------- Today's Challenge ---------- */
const dayKey = (back = 0) => { const d = new Date(); d.setDate(d.getDate() - back); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const dailyStreak = () => { const d = save.daily; return d && (d.day === dayKey() || d.day === dayKey(1)) ? d.streak : 0; };
function daily(stage) {
  const result = () => {
    stage.innerHTML = `<div class="panel"><p class="big">${save.daily.score} out of 5 today!</p><p>🔥 ${save.daily.streak}-day streak. 5 new questions tomorrow.</p>
      <div class="row"><a class="btn" href="#">All games</a></div></div>`;
  };
  if (save.daily && save.daily.day === dayKey()) return result();
  // The date picks the questions, so everyone gets the same 5 each day
  let seed = [...dayKey()].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const next = (m) => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return Math.floor(seed / 4294967296 * m); };
  const list = [["gk", 1], ["science", 2], ["maths", 2], ["gk", 3], ["science", 3]].map(([k, lv]) => { const p = BANK[k].filter((q) => q[3] === lv); return p[next(p.length)]; });
  let n = 0, score = 0;
  const ask = () => showQuestion(stage, `<span>Question ${n + 1} / 5</span><span>Correct ${score}</span>`, list[n], n === 4 ? "See result" : "Next question", (ok) => {
    if (ok) score++;
    if (++n < 5) return ask();
    save.daily = { day: dayKey(), score, streak: dailyStreak() + 1 };
    store(); yay(); result();
  });
  ask();
}
