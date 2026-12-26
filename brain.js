"use strict";
/* दिमाग वाले खेल: क्विज़, ज्ञान की सीढ़ी, सच या झूठ, जोड़ मिलाओ, आज का चैलेंज */

const TOPICS = { gk: "🌍 सामान्य ज्ञान", science: "🔬 साइंस", maths: "➗ गणित" };

/* नए सवाल पहले: जो आ चुके हैं वे तब तक नहीं आते जब तक बाकी खत्म न हों */
function freshQuestions(topics, count, level) {
  const seen = (save.seen = save.seen || {});
  const pool = topics.flatMap((k) => BANK[k].filter((q) => !level || q[3] === level));
  let left = pool.filter((q) => !seen[q[0]]);
  if (left.length < count) { pool.forEach((q) => delete seen[q[0]]); left = pool; }
  return shuffle(left).slice(0, count);
}
const markSeen = (q) => { save.seen = save.seen || {}; save.seen[q[0]] = 1; store(); };

/* एक सवाल दिखाओ; done(सही था?) "आगे" दबाने पर चलता है */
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
    stage.querySelector(".fact").textContent = (ok ? "शाबाश! " : "कोई बात नहीं। ") + fact;
    stage.querySelectorAll(".help button").forEach((x) => { x.disabled = true; });
    $("next").style.visibility = "visible"; $("next").focus({ preventScroll: true });
    $("next").onclick = () => done(ok);
  }));
}

/* ---------- क्विज़ ---------- */
function quiz(stage) {
  stage.innerHTML = `<div class="panel"><p class="big">कौन सा विषय?</p><p>10 सवाल, हर जवाब के बाद एक मज़ेदार बात।</p>
    <div class="row">${Object.entries({ ...TOPICS, all: "🎲 सब मिक्स" }).map(([k, v]) => `<button class="btn" data-k="${k}">${v}</button>`).join("")}</div></div>`;
  stage.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => {
    const list = freshQuestions(b.dataset.k === "all" ? Object.keys(TOPICS) : [b.dataset.k], 10);
    let n = 0, score = 0;
    const ask = () => showQuestion(stage, `<span>सवाल ${n + 1} / 10</span><span>सही ${score}</span>`, list[n], n === 9 ? "नतीजा देखो" : "अगला सवाल", (ok) => {
      if (ok) score++;
      if (++n < 10) return ask();
      finish("quiz", score >= 9 ? 3 : score >= 6 ? 2 : score >= 3 ? 1 : 0, score, `10 में से ${score} सही`,
        score === 10 ? "एक भी गलती नहीं!" : "अगली बार नए सवाल आएँगे। 3 सितारों के लिए 9 सही चाहिए।");
    });
    ask();
  }));
}

/* ---------- ज्ञान की सीढ़ी ---------- */
function ladder(stage) {
  const COINS = [100, 200, 500, 1000, 5000, 10000, 25000, 50000, 100000, 500000, 2500000, 10000000];
  const money = (n) => (n >= 10000000 ? "1 करोड़" : n >= 100000 ? `${n / 100000} लाख` : n.toLocaleString("en-IN")) + " सिक्के";
  const all = Object.keys(TOPICS);
  // हर लेवल से 4 सवाल और बदलने के लिए 1 फालतू
  const sets = [1, 2, 3].map((lv) => freshQuestions(all, 5, lv));
  const help = { half: true, swap: true, friend: true };
  let n = 0;
  const end = (steps, title, detail) => finish("ladder", steps >= 12 ? 3 : steps >= 8 ? 2 : steps >= 4 ? 1 : 0, steps, title, detail);

  function ask() {
    const lv = Math.floor(n / 4), q = sets[lv][n % 4];
    const steps = `<div class="ladder" aria-hidden="true">${COINS.map((_, i) => `<i class="${i < n ? "done" : i === n ? "now" : ""} ${i % 4 === 3 ? "safe" : ""}"></i>`).join("")}</div>
      <div class="row help"><button class="chip" data-h="half">50-50</button><button class="chip" data-h="swap">सवाल बदलो</button><button class="chip" data-h="friend">दोस्त से पूछो</button>${n ? `<button class="chip" data-h="quit">यहीं रुको</button>` : ""}</div>`;
    showQuestion(stage, `<span>सीढ़ी ${n + 1} / 12</span><span>${money(COINS[n])}</span>`, q, "आगे बढ़ो", (ok) => {
      if (!ok) {
        const safe = Math.floor(n / 4) * 4;
        return end(safe, safe ? money(COINS[safe - 1]) : "फिसल गए!", safe ? "पक्की सीढ़ी तक के सिक्के तुम्हारे!" : "पहली 4 सीढ़ियाँ पार कर लो, फिर सिक्के पक्के।");
      }
      if (++n === 12) return end(12, "1 करोड़ सिक्के! 👑", "सारी 12 सीढ़ियाँ पार! तुम ज्ञान के राजा हो।");
      ask();
    }, steps);
    stage.querySelectorAll("[data-h]").forEach((b) => {
      const h = b.dataset.h;
      if (h === "quit") { b.onclick = () => end(n, money(COINS[n - 1]), `${n} सीढ़ियाँ चढ़कर समझदारी से रुके।`); return; }
      b.disabled = !help[h];
      b.onclick = () => {
        help[h] = false; b.disabled = true;
        const wrong = shuffle([...stage.querySelectorAll(".option")].filter((x) => x.textContent !== q[1][0]));
        if (h === "swap") { sets[lv][n % 4] = sets[lv][4]; ask(); }
        if (h === "half") wrong.slice(0, 2).forEach((x) => { x.disabled = true; x.style.opacity = 0.15; });
        if (h === "friend") {
          const guess = Math.random() < 0.85 ? q[1][0] : wrong.find((x) => !x.disabled).textContent;
          stage.querySelector(".fact").textContent = `दोस्त बोला: "मुझे लगता है ${guess}, पर पक्का नहीं पता।"`;
        }
      };
    });
  }
  stage.innerHTML = `<div class="panel"><p class="big">🪜 1 करोड़ सिक्कों तक चढ़ो!</p><p>12 सवाल, हर सवाल पिछले से मुश्किल। एक गलती और खेल खत्म, पर हर चौथी सीढ़ी पक्की है। तीन मदद मिलेंगी, हर एक सिर्फ़ एक बार।</p><div class="row"><button class="btn" id="go">चढ़ना शुरू</button></div></div>`;
  $("go").onclick = ask;
}

/* ---------- सच या झूठ ---------- */
function truth(stage) {
  const list = shuffle(FACTS), LIMIT = 9000;
  let n = 0, score = 0, lives = 3, timer;
  const over = () => finish("truth", score >= 22 ? 3 : score >= 13 ? 2 : score >= 6 ? 1 : 0, score, `${score} सही पकड़े`,
    lives ? "सारे वाक्य खत्म कर दिए!" : "3 सितारों के लिए 22 सही चाहिए।");
  function ask() {
    if (!lives || n >= list.length) return over();
    const [text, truthy, why] = list[n++];
    const end = Date.now() + LIMIT;
    stage.innerHTML = `<div class="hud"><span>सही ${score}</span><span>${"❤️".repeat(lives)}</span></div>
      <div class="timer"><i></i></div>
      <div class="panel"><div class="question">${text}</div>
      <div class="options"><button class="option yes">👍 सच</button><button class="option no">👎 झूठ</button></div>
      <p class="fact" aria-live="polite"></p><button class="btn" id="next" style="visibility:hidden">आगे</button></div>`;
    const bar = stage.querySelector(".timer i"), yes = stage.querySelector(".yes"), no = stage.querySelector(".no");
    const answer = (said) => {
      clearInterval(timer);
      yes.disabled = no.disabled = true;
      (truthy ? yes : no).classList.add("right");
      if (said === truthy) { score++; beep(660); timer = setTimeout(ask, 600); return; }
      lives--; oops();
      if (said !== null) (said ? yes : no).classList.add("wrong");
      stage.querySelector(".fact").textContent = (said === null ? "टाइम खत्म! " : "") + why;
      $("next").style.visibility = "visible"; $("next").focus({ preventScroll: true }); $("next").onclick = ask;
    };
    yes.onclick = () => answer(true); no.onclick = () => answer(false);
    timer = setInterval(() => {
      const left = Math.max(0, end - Date.now());
      bar.style.transform = `scaleX(${left / LIMIT})`;
      if (!left) answer(null);
    }, 100);
  }
  stage.innerHTML = `<div class="panel"><p class="big">🕵️ झूठ पकड़ो!</p><p>हर वाक्य के लिए 9 सेकंड। 3 गलतियाँ और खेल खत्म।</p><div class="row"><button class="btn" id="go">शुरू करो</button></div></div>`;
  $("go").onclick = ask;
  return () => { clearInterval(timer); clearTimeout(timer); };
}

/* ---------- जोड़ मिलाओ ---------- */
function match(stage) {
  const rounds = shuffle(PAIRS).slice(0, 3);
  let r = 0, miss = 0, wait;
  function play() {
    const [name, pairs] = rounds[r], use = shuffle(pairs).slice(0, 5);
    let chosen = null, done = 0;
    const col = (side) => shuffle(use.map((_, i) => i)).map((i) => `<button class="option" data-s="${side}" data-i="${i}">${use[i][side]}</button>`).join("");
    stage.innerHTML = `<div class="hud"><span>राउंड ${r + 1} / 3</span><span id="miss">गलती ${miss}</span></div>
      <div class="panel"><p class="big">${name}</p><div class="match"><div>${col(0)}</div><div>${col(1)}</div></div></div>
      <p class="hint">एक तरफ़ से एक चुनो, फिर दूसरी तरफ़ उसका जोड़ीदार।</p>`;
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
          finish("match", miss <= 1 ? 3 : miss <= 4 ? 2 : 1, Math.max(0, 20 - miss), miss ? `${miss} गलती में पूरा` : "एक भी गलती नहीं!", "3 सितारों के लिए 1 से ज़्यादा गलती नहीं चलेगी।");
        }, 900);
      } else {
        miss++; $("miss").textContent = `गलती ${miss}`; oops();
        [a, b].forEach((x) => { x.classList.add("wrong"); setTimeout(() => x.classList.remove("wrong"), 450); });
      }
    }));
  }
  play();
  return () => clearTimeout(wait);
}

/* ---------- आज का चैलेंज ---------- */
const dayKey = (back = 0) => { const d = new Date(); d.setDate(d.getDate() - back); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const dailyStreak = () => { const d = save.daily; return d && (d.day === dayKey() || d.day === dayKey(1)) ? d.streak : 0; };
function daily(stage) {
  const result = () => {
    stage.innerHTML = `<div class="panel"><p class="big">आज 5 में से ${save.daily.score} सही!</p><p>🔥 ${save.daily.streak} दिन लगातार। कल नए 5 सवाल मिलेंगे।</p>
      <div class="row"><a class="btn" href="#">मेले में वापस</a></div></div>`;
  };
  if (save.daily && save.daily.day === dayKey()) return result();
  // तारीख से सवाल तय होते हैं, इसलिए एक दिन सबको वही 5 सवाल मिलते हैं
  let seed = [...dayKey()].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const next = (m) => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return Math.floor(seed / 4294967296 * m); };
  const list = [["gk", 1], ["science", 2], ["maths", 2], ["gk", 3], ["science", 3]].map(([k, lv]) => { const p = BANK[k].filter((q) => q[3] === lv); return p[next(p.length)]; });
  let n = 0, score = 0;
  const ask = () => showQuestion(stage, `<span>आज का सवाल ${n + 1} / 5</span><span>सही ${score}</span>`, list[n], n === 4 ? "नतीजा देखो" : "अगला सवाल", (ok) => {
    if (ok) score++;
    if (++n < 5) return ask();
    save.daily = { day: dayKey(), score, streak: dailyStreak() + 1 };
    store(); yay(); result();
  });
  ask();
}
