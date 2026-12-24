// SOUND ENGINE: lightweight Web Audio API beeps (no external files)
const sound = {
  enabled: true,
  ctx: null,
  play(type) {
    if (!this.enabled) return;
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      const now = this.ctx.currentTime;

      if (type === "ok") {
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.setValueAtTime(780, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.22);
      } else if (type === "err") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.setValueAtTime(130, now + 0.1);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === "hint") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(400, now);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.start(now);
        osc.stop(now + 0.14);
      } else if (type === "win") {
        [523, 659, 784, 1046].forEach((freq, i) => {
          const o = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          o.connect(g);
          g.connect(this.ctx.destination);
          o.frequency.setValueAtTime(freq, now + i * 0.1);
          g.gain.setValueAtTime(0.07, now + i * 0.1);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.25);
          o.start(now + i * 0.1);
          o.stop(now + i * 0.1 + 0.25);
        });
      }
    } catch (e) {}
  }
};

// QUESTION POOL: 16 challenges, 6 randomly picked each game
const questionPool = [
  { title: "HTML gate", code: "Which tag creates a hyperlink?", answer: ["a"], hint: "It stands for anchor." },
  { title: "CSS lock", code: "#box { color: red; }\n.box { color: blue; }\ndiv  { color: green; }\n\n<div id=\"box\" class=\"box\">: what color is the text?", answer: ["red"], hint: "An id is more specific than a class." },
  { title: "JavaScript trap", code: "console.log(\"5\" + 3 - 2);", answer: ["51"], hint: "+ joins strings, - converts to numbers." },
  { title: "Type vault", code: "console.log(typeof null);", answer: ["object"], hint: "A famous old JavaScript bug." },
  { title: "HTTP tunnel", code: "Which status code means Not Found?", answer: ["404"], hint: "You have seen it on broken links." },
  { title: "MVC core", code: "In MVC, which part manages data and business rules?", answer: ["model"], hint: "Not the View, not the Controller." },
  { title: "Semantic firewall", code: "Which HTML attribute provides alternative text for an <img>?", answer: ["alt"], hint: "Three letters, short for alternative." },
  { title: "Flexbox cipher", code: "Which CSS property aligns flex items along the main axis?", answer: ["justify-content"], hint: "Two words with a hyphen. Starts with justify." },
  { title: "Array hatch", code: "const arr = [1, 2, 3];\narr.push(4);\nconsole.log(arr.length);", answer: ["4"], hint: "push() adds an item to the end of the array." },
  { title: "Equality maze", code: "console.log(0 == \"0\");", answer: ["true"], hint: "Loose equality converts types before comparing." },
  { title: "Strict vault", code: "console.log(5 === \"5\");", answer: ["false"], hint: "Triple equals checks both value and type." },
  { title: "HTTP security", code: "Which HTTP method is typically used to create a new resource?", answer: ["post"], hint: "Not GET, PUT, or DELETE." },
  { title: "Status shield", code: "Which HTTP status code means Unauthorized?", answer: ["401"], hint: "Right after 400 Bad Request." },
  { title: "SQL terminal", code: "Which SQL keyword is used to filter rows?", answer: ["where"], hint: "SELECT * FROM users ____ id = 1;" },
  { title: "DOM bridge", code: "Which JS method selects the FIRST element matching a CSS selector?", answer: ["queryselector", "document.queryselector"], hint: "Starts with query..." },
  { title: "CSS box", code: "Which property controls the space INSIDE an element's border?", answer: ["padding"], hint: "Margin is outside, ____ is inside." }
];

// MODEL: data and game rules
const model = {
  totalDoors: 6,
  maxLives: 3,
  hintPenalty: 15,
  doors: [],
  level: 0,
  lives: 3,
  hintsUsed: 0,
  penalty: 0,
  start: null,
  pickRandomDoors() {
    const shuffled = [...questionPool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    this.doors = shuffled.slice(0, this.totalDoors);
  },
  reset() {
    this.pickRandomDoors();
    this.level = 0;
    this.lives = this.maxLives;
    this.hintsUsed = 0;
    this.penalty = 0;
    this.start = null;
  },
  useHint() {
    this.start = this.start || Date.now();
    this.hintsUsed++;
    this.penalty += this.hintPenalty;
    return this.doors[this.level].hint;
  },
  check(input) {
    this.start = this.start || Date.now();
    const clean = input.trim().toLowerCase().replace(/[<>]/g, "").replace(/\(\)/g, "");
    const validAnswers = this.doors[this.level].answer;
    const correct = validAnswers.includes(clean);
    if (correct) this.level++;
    else this.lives--;
    return correct;
  },
  seconds() {
    const elapsed = this.start ? Math.floor((Date.now() - this.start) / 1000) : 0;
    return elapsed + this.penalty;
  },
  won() { return this.level === this.doors.length; },
  over() { return this.won() || this.lives === 0; },
  best() { try { return Number(localStorage.getItem("best")) || 0; } catch (e) { return 0; } },
  saveBest() {
    const time = this.seconds();
    if (this.best() && this.best() <= time) return;
    try { localStorage.setItem("best", time); } catch (e) {}
  }
};

// VIEW: everything on the screen
const view = {
  $: (id) => document.getElementById(id),
  status() {
    const hearts = "♥".repeat(model.lives) + "♡".repeat(model.maxLives - model.lives);
    this.$("status").textContent = `Time: ${model.seconds()}s | Lives: ${hearts} | Doors: ${model.level}/${model.doors.length}`;
    this.$("bar").max = model.doors.length;
    this.$("bar").value = model.level;
  },
  clearDoors() {
    document.querySelectorAll("#rooms section:not(#intro)").forEach((s) => s.remove());
  },
  typewrite(el, text) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = text;
      return;
    }
    el.textContent = "";
    let i = 0;
    const timer = setInterval(() => {
      el.textContent += text[i];
      i++;
      if (i >= text.length) clearInterval(timer);
    }, 18);
  },
  addDoor(index, onAnswer, onHint, shouldScroll = true) {
    const door = model.doors[index];
    const section = document.createElement("section");
    section.id = "door" + index;
    section.innerHTML = `
      <h2>Door ${index + 1}: ${door.title}</h2>
      <pre></pre>
      <form class="actions">
        <input aria-label="Your answer" placeholder="Type answer..." autocomplete="off" autocapitalize="off">
        <button type="submit">Unlock</button>
      </form>
      <button type="button" class="hint-btn">Hint (+${model.hintPenalty}s)</button>
      <p aria-live="polite"></p>
    `;

    const pre = section.querySelector("pre");
    const hintBtn = section.querySelector(".hint-btn");
    const input = section.querySelector("input");

    this.typewrite(pre, door.code);

    hintBtn.onclick = () => {
      hintBtn.disabled = true;
      onHint(section);
    };
    section.querySelector("form").onsubmit = (event) => {
      event.preventDefault();
      onAnswer(section, input.value);
    };

    this.$("rooms").append(section);

    if (shouldScroll) {
      section.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => input.focus({ preventScroll: true }), 450);
    }
  },
  message(section, text) { section.querySelector("p").textContent = text; },
  shake(section) {
    section.classList.remove("wrong");
    void section.offsetWidth;
    section.classList.add("wrong");
  },
  finish(section) {
    section.querySelector("form").hidden = true;
    section.querySelector(".hint-btn").hidden = true;
  },
  showSummary(section, won, onRestart) {
    const card = document.createElement("div");
    card.className = "summary-card";
    const time = model.seconds();
    const hearts = "♥".repeat(model.lives) + "♡".repeat(model.maxLives - model.lives);
    card.innerHTML = `
      <h3>${won ? "🔓 System Breached — You Escaped!" : "🔒 System Locked — Game Over"}</h3>
      <p>Time: <strong>${time}s</strong> (Hints used: ${model.hintsUsed})</p>
      <p>Lives left: ${hearts}</p>
      <p>Doors unlocked: ${model.level}/${model.doors.length}</p>
      <div class="actions">
        <button type="button" class="copy-btn">Copy score</button>
        <button type="button" class="restart-btn">Play again (New questions)</button>
      </div>
    `;

    const copyBtn = card.querySelector(".copy-btn");
    copyBtn.onclick = async () => {
      const shareText = `Hacker Escape Room | ${won ? "Escaped" : "Locked out"} in ${time}s | Doors: ${model.level}/${model.doors.length} | Lives: ${model.lives}/${model.maxLives} | Hints: ${model.hintsUsed}`;
      try {
        await navigator.clipboard.writeText(shareText);
        copyBtn.textContent = "Copied!";
      } catch (e) {
        copyBtn.textContent = "Copy failed";
      }
    };

    card.querySelector(".restart-btn").onclick = onRestart;
    section.append(card);
  }
};

// CONTROLLER: connects the model and the view
const controller = {
  timer: null,
  hint(section) {
    sound.play("hint");
    const hintText = model.useHint();
    view.message(section, `Hint: ${hintText} (+${model.hintPenalty}s)`);
    view.status();
  },
  answer(section, input) {
    if (model.over() || !input.trim()) return;
    if (model.check(input)) {
      sound.play("ok");
      section.classList.add("open");
      view.finish(section);
      view.message(section, "Access granted.");
      if (!model.won()) {
        view.addDoor(model.level, (s, v) => controller.answer(s, v), (s) => controller.hint(s), true);
      }
    } else {
      sound.play("err");
      view.shake(section);
      view.message(section, "Access denied.");
    }
    if (model.over()) controller.end(section);
    view.status();
  },
  end(section) {
    clearInterval(this.timer);
    view.finish(section);
    const won = model.won();
    if (won) {
      sound.play("win");
      model.saveBest();
      view.$("best").textContent = `Best escape: ${model.best()}s`;
    }
    view.showSummary(section, won, () => controller.startGame(true));
  },
  startGame(scrollToFirst = false) {
    clearInterval(this.timer);
    model.reset();
    view.clearDoors();
    view.addDoor(0, (s, v) => controller.answer(s, v), (s) => controller.hint(s), scrollToFirst);
    view.status();
    this.timer = setInterval(() => view.status(), 1000);
  },
  init() {
    if (model.best()) view.$("best").textContent = `Best escape: ${model.best()}s`;

    const soundBtn = view.$("soundToggle");
    soundBtn.onclick = () => {
      sound.enabled = !sound.enabled;
      soundBtn.textContent = sound.enabled ? "🔊 Sound: ON" : "🔇 Sound: OFF";
    };

    view.$("enterBtn").onclick = () => {
      setTimeout(() => {
        const firstInput = document.querySelector("#door0 input");
        if (firstInput) firstInput.focus({ preventScroll: true });
      }, 450);
    };

    this.startGame(false);
  }
};
controller.init();

// Falling code background (responsive)
const canvas = document.getElementById("rain");
const pen = canvas.getContext("2d");
let drops = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  drops = Array(Math.ceil(canvas.width / 18)).fill(0);
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  setInterval(() => {
    pen.fillStyle = "rgba(5, 13, 22, 0.1)";
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.fillStyle = "#3ee89b";
    pen.font = "16px monospace";
    drops.forEach((y, i) => {
      pen.fillText("01{}<>;"[Math.floor(Math.random() * 7)], i * 18, y);
      drops[i] = y > canvas.height && Math.random() > 0.97 ? 0 : y + 18;
    });
  }, 70);
}