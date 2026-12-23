/* ==========================================================================
   For My Beautiful Soumyaa — Interactive Romantic Letter Engine
   Zero dependencies, zero backend, works everywhere!
   ========================================================================== */

// ✎ EDIT THIS DATE to your real special day together (YYYY-MM-DD)
// Soumyaa can also edit it right inside the website (saved in browser localStorage).
const DEFAULT_START_DATE = "2025-01-01";
const STORAGE_KEY_DATE = "soumyaa_grateful_start_date_v1";

// Verbatim heartfelt apology letter
const APOLOGY_MESSAGE = `My prettiest babyyy,

I know I might have hurt you, and honestly, the last thing I ever want is to be the reason behind your sadness.

I'm sorry, Soumyaa. I'm sorry for the moments when I didn't understand you, when my words or actions made you feel bad, and for anything that made you question how much you mean to me.

You deserve love, patience, understanding and happiness. I don't expect a website or a few words to magically fix everything, but I want you to know that I genuinely care, and I'm willing to understand, learn and do better.

You're my beautiful girl, and I never want you to feel that your feelings don't matter to me.

I love you, babyyy. I'm really sorry. 🥺`;

// Playful captions while "I need a little time 🥺" dodges
const DODGE_CAPTIONS = [
  "Hehe nope, too slow! 🥺",
  "Wait wait, reconsider? 💕",
  "My heart just did a backflip! 🙈",
  "Catch me if you can, babyy! ✨",
  "Not letting that one go so easily! 🧸",
  "Pretty please with extra hugs? 🥺💗"
];
const MAX_PLAYFUL_DODGES = 6;

// State
let currentPage = 1;
let isTransitioning = false;
let typewriterTimer = null;
let typewriterIndex = 0;
let typewriterDone = false;
const openedReasons = new Set();
let envelopeOpened = false;
let dodgeCount = 0;
let dodgeExhausted = false;
let dodgeLocked = false;
let lastDodgeAt = 0;

// DOM refs
const pages = Array.from(document.querySelectorAll(".story-page"));
const pageDotsNav = document.getElementById("page-dots");
const pageDotButtons = Array.from(document.querySelectorAll(".page-dot"));

const musicToggle = document.getElementById("music-toggle");
const musicLabel = document.getElementById("music-label");

const typewriterEl = document.getElementById("typewriter-text");
const typewriterCursor = document.getElementById("typewriter-cursor");
const letterSignoff = document.getElementById("letter-signoff");
const skipTypeBtn = document.getElementById("skip-type-btn");
const replayTypeBtn = document.getElementById("replay-type-btn");

const reasonCards = Array.from(document.querySelectorAll(".reason-card"));
const cardsProgressEl = document.getElementById("cards-progress");

const daysCountEl = document.getElementById("days-count");
const sinceDateLabelEl = document.getElementById("since-date-label");
const editDateBtn = document.getElementById("edit-date-btn");
const dateEditor = document.getElementById("date-editor");
const startDateInput = document.getElementById("start-date-input");
const saveDateBtn = document.getElementById("save-date-btn");

const promiseEnvelope = document.getElementById("promise-envelope");
const envelopeStage = promiseEnvelope.closest(".envelope-stage");
const envelopeHint = document.getElementById("envelope-hint");
const promiseReadCard = document.getElementById("promise-fallback-note");

const btnYes = document.getElementById("btn-yes");
const btnTime = document.getElementById("btn-time");
const choiceButtons = document.getElementById("choice-buttons");
const dodgeWhisper = document.getElementById("dodge-whisper");
const timeResponseCard = document.getElementById("time-response-card");
const timeToYesBtn = document.getElementById("time-to-yes-btn");
const replayFromTimeBtn = document.getElementById("replay-from-time-btn");

const celebrationOverlay = document.getElementById("celebration-overlay");
const moreConfettiBtn = document.getElementById("more-confetti-btn");
const replayAllBtn = document.getElementById("replay-all-btn");

const secretStar = document.getElementById("secret-star");
const secretModal = document.getElementById("secret-modal");
const secretBackdrop = document.getElementById("secret-backdrop");
const secretCloseBtn = document.getElementById("secret-close-btn");

/* ==========================================================================
   1. GENTLE ROMANTIC MUSIC BOX (Web Audio API — zero broken external MP3s!)
   ========================================================================== */
const MusicBox = (() => {
  let ctx = null;
  let masterGain = null;
  let loopTimer = null;
  let isPlaying = false;
  let stepIndex = 0;

  // Dreamy lullaby arpeggio progression: Fmaj7 -> Dm7 -> Bbmaj7 -> Csus4/C
  const melody = [
    // Bar 1: Fmaj7
    349.23, 440.0, 523.25, 659.25, 523.25, 440.0,
    // Bar 2: Dm7
    293.66, 349.23, 440.0, 523.25, 440.0, 349.23,
    // Bar 3: Bbmaj7
    233.08, 293.66, 349.23, 440.0, 349.23, 293.66,
    // Bar 4: C6 -> C
    261.63, 329.63, 392.0, 440.0, 392.0, 329.63,
    // High tender answer melody
    659.25, 587.33, 523.25, 440.0, 523.25, 587.33,
    523.25, 440.0, 392.0, 349.23, 440.0, 523.25
  ];

  const bassMap = {
    0: 174.61,  // F3
    6: 146.83,  // D3
    12: 116.54, // Bb2
    18: 130.81, // C3
    24: 174.61, // F3
    30: 130.81  // C3
  };

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.0;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return true;
  }

  function playNote(freq, startTime, duration, volume = 0.12, type = "sine") {
    if (!ctx || !masterGain) return;

    const osc = ctx.createOscillator();
    const oscOver = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    // Subtle music-box bell shimmer harmonic
    oscOver.type = "triangle";
    oscOver.frequency.setValueAtTime(freq * 2, startTime);

    const overGain = ctx.createGain();
    overGain.gain.value = 0.11;

    osc.connect(env);
    oscOver.connect(overGain);
    overGain.connect(env);
    env.connect(masterGain);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc.start(startTime);
    oscOver.start(startTime);
    osc.stop(startTime + duration + 0.05);
    oscOver.stop(startTime + duration + 0.05);
  }

  function tick() {
    if (!isPlaying || !ctx) return;
    const now = ctx.currentTime + 0.02;
    const note = melody[stepIndex % melody.length];
    const bass = bassMap[stepIndex % melody.length];

    playNote(note, now, 2.2, 0.1, "sine");
    if (bass) {
      playNote(bass, now, 3.6, 0.075, "triangle");
    }
    stepIndex++;
  }

  function start() {
    if (!ensureContext()) return;
    if (isPlaying) return;
    isPlaying = true;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.001), now);
    masterGain.gain.linearRampToValueAtTime(0.45, now + 0.9);
    tick();
    loopTimer = setInterval(tick, 690);
    updateUI();
  }

  function stop() {
    if (!isPlaying) return;
    isPlaying = false;
    if (loopTimer) {
      clearInterval(loopTimer);
      loopTimer = null;
    }
    if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
    }
    updateUI();
  }

  function toggle() {
    if (isPlaying) stop();
    else start();
  }

  function playHappyChime() {
    if (!ensureContext()) return;
    const now = ctx.currentTime + 0.02;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    chord.forEach((f, i) => {
      playNote(f, now + i * 0.085, 2.4, 0.14, "sine");
    });
  }

  function playSoftPop() {
    if (!ctx || !isPlaying) return;
    playNote(783.99, ctx.currentTime + 0.01, 0.55, 0.07, "sine");
  }

  function updateUI() {
    musicToggle.classList.toggle("is-playing", isPlaying);
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicLabel.textContent = isPlaying ? "Music On" : "Play Music";
  }

  return { start, stop, toggle, playHappyChime, playSoftPop, isPlaying: () => isPlaying };
})();

musicToggle.addEventListener("click", MusicBox.toggle);

/* ==========================================================================
   2. AMBIENT CANVAS (Floating hearts, stars, sparkles & flower petals)
   ========================================================================== */
const ambientCanvas = document.getElementById("ambient-canvas");
const aCtx = ambientCanvas.getContext("2d");
let ambientItems = [];
let width = 0;
let height = 0;

function resizeCanvases() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  ambientCanvas.width = Math.floor(width * dpr);
  ambientCanvas.height = Math.floor(height * dpr);
  ambientCanvas.style.width = width + "px";
  ambientCanvas.style.height = height + "px";
  aCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  celebrationCanvas.width = Math.floor(width * dpr);
  celebrationCanvas.height = Math.floor(height * dpr);
  celebrationCanvas.style.width = width + "px";
  celebrationCanvas.style.height = height + "px";
  cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function createAmbientParticle(randomY = false) {
  const types = ["heart", "petal", "star", "sparkle"];
  const weights = [0.3, 0.34, 0.2, 0.16];
  const r = Math.random();
  let sum = 0;
  let type = "heart";
  for (let i = 0; i < types.length; i++) {
    sum += weights[i];
    if (r <= sum) { type = types[i]; break; }
  }
  const palette = ["#f7b2ca", "#e8a0bc", "#d3bdf5", "#ffd6e5", "#fff4c9", "#f4c4d4"];
  return {
    type,
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -20 - Math.random() * 40,
    size: type === "sparkle" ? 3 + Math.random() * 4 : 6 + Math.random() * 9,
    speedY: type === "sparkle" ? 0.18 + Math.random() * 0.25 : 0.32 + Math.random() * 0.55,
    speedX: (Math.random() - 0.5) * 0.35,
    swayAmp: 0.35 + Math.random() * 0.85,
    swayPhase: Math.random() * Math.PI * 2,
    swayFreq: 0.008 + Math.random() * 0.015,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.018,
    alpha: 0.28 + Math.random() * 0.45,
    color: palette[Math.floor(Math.random() * palette.length)]
  };
}

function drawHeart(ctx, size) {
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(-size, -size * 0.35, -size * 0.5, -size * 1.15, 0, -size * 0.35);
  ctx.bezierCurveTo(size * 0.5, -size * 1.15, size, -size * 0.35, 0, size * 0.35);
  ctx.closePath();
  ctx.fill();
}

function drawPetal(ctx, size) {
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(size * 0.72, -size * 0.5, size * 0.65, size * 0.75, 0, size);
  ctx.bezierCurveTo(-size * 0.65, size * 0.75, -size * 0.72, -size * 0.5, 0, -size);
  ctx.closePath();
  ctx.fill();
}

function drawStar(ctx, size) {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const x1 = Math.cos(angle) * size;
    const y1 = Math.sin(angle) * size;
    const mid = angle + Math.PI / 4;
    const x2 = Math.cos(mid) * size * 0.28;
    const y2 = Math.sin(mid) * size * 0.28;
    if (i === 0) ctx.moveTo(x1, y1);
    else ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.closePath();
  ctx.fill();
}

function initAmbient() {
  const count = Math.min(46, Math.max(24, Math.floor(width / 30)));
  ambientItems = [];
  for (let i = 0; i < count; i++) {
    ambientItems.push(createAmbientParticle(true));
  }
}

function animateAmbient() {
  aCtx.clearRect(0, 0, width, height);
  for (let i = 0; i < ambientItems.length; i++) {
    const p = ambientItems[i];
    p.swayPhase += p.swayFreq;
    p.y += p.speedY;
    p.x += p.speedX + Math.sin(p.swayPhase) * p.swayAmp * 0.35;
    p.rot += p.rotSpeed;

    if (p.y > height + 30 || p.x < -35 || p.x > width + 35) {
      ambientItems[i] = createAmbientParticle(false);
      continue;
    }

    aCtx.save();
    aCtx.translate(p.x, p.y);
    aCtx.rotate(p.rot);
    const twinkle = p.type === "star" || p.type === "sparkle"
      ? 0.65 + 0.35 * Math.sin(p.swayPhase * 3.2)
      : 1;
    aCtx.globalAlpha = p.alpha * twinkle;
    aCtx.fillStyle = p.color;

    if (p.type === "heart") drawHeart(aCtx, p.size * 0.9);
    else if (p.type === "petal") drawPetal(aCtx, p.size * 0.72);
    else if (p.type === "star") drawStar(aCtx, p.size * 0.78);
    else {
      aCtx.beginPath();
      aCtx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
      aCtx.fill();
    }
    aCtx.restore();
  }
  requestAnimationFrame(animateAmbient);
}

/* ==========================================================================
   3. CELEBRATION CANVAS (Hearts, Flowers, Confetti Physics)
   ========================================================================== */
const celebrationCanvas = document.getElementById("celebration-canvas");
const cCtx = celebrationCanvas.getContext("2d");
let confetti = [];
let confettiRunning = false;

function launchCelebrationBurst(waves = 3) {
  const colors = ["#ff78a5", "#f8a6c4", "#c6a3f0", "#ffd166", "#ffeff5", "#a7e6d7", "#f284a8"];
  const emojis = ["💗", "🌸", "🌷", "💖", "✨", "🥰", "🎀", "💜"];

  const origins = [
    { x: 0.14, y: 0.58, angle: -Math.PI * 0.36 },
    { x: 0.86, y: 0.58, angle: -Math.PI * 0.64 },
    { x: 0.5, y: 0.16, angle: Math.PI * 0.5 }
  ];

  for (let w = 0; w < waves; w++) {
    setTimeout(() => {
      const origin = origins[w % origins.length];
      const originX = width * origin.x;
      const originY = height * origin.y;
      const count = 68;

      for (let i = 0; i < count; i++) {
        const angle = origin.angle + (Math.random() - 0.5) * Math.PI * 0.95;
        const speed = 5.5 + Math.random() * 10.5;
        const isEmoji = Math.random() < 0.25;
        confetti.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (origin.y > 0.4 ? 2.8 : 0),
          gravity: 0.14 + Math.random() * 0.08,
          drag: 0.986,
          size: isEmoji ? 18 + Math.random() * 11 : 6 + Math.random() * 7,
          color: colors[Math.floor(Math.random() * colors.length)],
          emoji: isEmoji ? emojis[Math.floor(Math.random() * emojis.length)] : null,
          shape: Math.random() < 0.45 ? "heart" : Math.random() < 0.7 ? "rect" : "circle",
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.18,
          life: 1,
          decay: 0.004 + Math.random() * 0.0038
        });
      }
      if (!confettiRunning) {
        confettiRunning = true;
        animateConfetti();
      }
    }, w * 260);
  }
}

function animateConfetti() {
  cCtx.clearRect(0, 0, width, height);
  for (let i = confetti.length - 1; i >= 0; i--) {
    const p = confetti[i];
    p.vx *= p.drag;
    p.vy = p.vy * p.drag + p.gravity;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.rotSpeed;
    p.life -= p.decay;

    if (p.life <= 0 || p.y > height + 60) {
      confetti.splice(i, 1);
      continue;
    }

    cCtx.save();
    cCtx.translate(p.x, p.y);
    cCtx.rotate(p.rot);
    cCtx.globalAlpha = Math.max(0, Math.min(1, p.life));

    if (p.emoji) {
      cCtx.font = `${p.size}px serif`;
      cCtx.textAlign = "center";
      cCtx.textBaseline = "middle";
      cCtx.fillText(p.emoji, 0, 0);
    } else {
      cCtx.fillStyle = p.color;
      if (p.shape === "heart") drawHeart(cCtx, p.size * 0.9);
      else if (p.shape === "circle") {
        cCtx.beginPath();
        cCtx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        cCtx.fill();
      } else {
        cCtx.fillRect(-p.size * 0.55, -p.size * 0.3, p.size * 1.1, p.size * 0.6);
      }
    }
    cCtx.restore();
  }

  if (confetti.length > 0) {
    requestAnimationFrame(animateConfetti);
  } else {
    confettiRunning = false;
    cCtx.clearRect(0, 0, width, height);
  }
}

// Mini puff bursts on clicks/dodges/taps
function spawnPuff(x, y, symbols = ["💗", "✨", "🌸"], count = 6) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.className = "puff-emoji";
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.left = x + "px";
    el.style.top = y + "px";
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const dist = 34 + Math.random() * 44;
    el.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    el.style.setProperty("--dy", `${Math.sin(angle) * dist - 14}px`);
    el.style.setProperty("--rot", `${(Math.random() - 0.5) * 60}deg`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }
}

/* ==========================================================================
   4. PAGE TRANSITIONS & NAVIGATION
   ========================================================================== */
function goToPage(targetNum) {
  if (isTransitioning || targetNum === currentPage) return;
  const fromEl = pages.find((p) => Number(p.dataset.page) === currentPage);
  const toEl = pages.find((p) => Number(p.dataset.page) === targetNum);
  if (!fromEl || !toEl) return;

  isTransitioning = true;

  // Reset dodging button back into layout whenever leaving Page 5
  if (currentPage === 5 && targetNum !== 5) {
    resetDodgeButtonPosition();
  }

  fromEl.classList.remove("is-active");
  fromEl.classList.add("is-leaving");

  setTimeout(() => {
    fromEl.classList.remove("is-leaving");
    toEl.classList.add("is-active");
    currentPage = targetNum;
    window.scrollTo({ top: 0, behavior: "smooth" });
    updateDots();
    isTransitioning = false;

    if (targetNum === 2 && !typewriterDone && typewriterIndex === 0) {
      startTypewriter();
    }
    if (targetNum === 5) {
      dodgeLocked = true;
      setTimeout(() => {
        if (celebrationOverlay.classList.contains("is-hidden")) {
          dodgeLocked = false;
        }
      }, 700);
    }
  }, 380);
}

function updateDots() {
  pageDotsNav.classList.toggle("is-hidden", currentPage === 1);
  pageDotButtons.forEach((btn) => {
    btn.classList.toggle("is-active", Number(btn.dataset.go) === currentPage);
  });
}

// Page 1 opening button — starts gentle music on first user interaction!
document.getElementById("open-surprise-btn").addEventListener("click", (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  spawnPuff(rect.left + rect.width / 2, rect.top + rect.height / 2, ["💗", "✨", "🌸", "🤍"], 9);
  MusicBox.start();
  goToPage(2);
});

document.getElementById("to-page-3-btn").addEventListener("click", () => goToPage(3));
document.getElementById("to-page-4-btn").addEventListener("click", () => goToPage(4));
document.getElementById("to-page-5-btn").addEventListener("click", () => goToPage(5));

pageDotButtons.forEach((btn) => {
  btn.addEventListener("click", () => goToPage(Number(btn.dataset.go)));
});

/* ==========================================================================
   5. PAGE 2: HEARTFELT TYPEWRITER ANIMATION
   ========================================================================== */
function finishTypewriter() {
  if (typewriterTimer) {
    clearTimeout(typewriterTimer);
    typewriterTimer = null;
  }
  typewriterEl.textContent = APOLOGY_MESSAGE;
  typewriterIndex = APOLOGY_MESSAGE.length;
  typewriterDone = true;
  typewriterCursor.classList.add("is-done");
  letterSignoff.classList.add("is-visible");
  skipTypeBtn.classList.add("is-hidden");
  replayTypeBtn.classList.remove("is-hidden");
}

function startTypewriter() {
  if (typewriterTimer) clearTimeout(typewriterTimer);
  typewriterEl.textContent = "";
  typewriterIndex = 0;
  typewriterDone = false;
  typewriterCursor.classList.remove("is-done");
  letterSignoff.classList.remove("is-visible");
  skipTypeBtn.classList.remove("is-hidden");
  replayTypeBtn.classList.add("is-hidden");

  function step() {
    if (typewriterIndex >= APOLOGY_MESSAGE.length) {
      finishTypewriter();
      return;
    }
    const ch = APOLOGY_MESSAGE[typewriterIndex];
    // Keep surrogate pairs (emojis like 🥺) together so they never glitch!
    const codePoint = APOLOGY_MESSAGE.codePointAt(typewriterIndex);
    const charStr = String.fromCodePoint(codePoint);
    typewriterEl.textContent += charStr;
    typewriterIndex += charStr.length;

    let delay = 26;
    if (ch === "." || ch === "!" || ch === "?") delay = 290;
    else if (ch === ",") delay = 140;
    else if (ch === "\n") delay = 210;

    typewriterTimer = setTimeout(step, delay);
  }
  step();
}

skipTypeBtn.addEventListener("click", finishTypewriter);
replayTypeBtn.addEventListener("click", startTypewriter);

/* ==========================================================================
   6. PAGE 3: INTERACTIVE REASONS CARDS & GRATEFUL COUNTER
   ========================================================================== */
reasonCards.forEach((card) => {
  card.addEventListener("click", () => {
    const idx = card.dataset.index;
    const isOpen = card.classList.toggle("is-flipped");
    card.setAttribute("aria-expanded", String(isOpen));
    MusicBox.playSoftPop();

    if (isOpen) {
      openedReasons.add(idx);
      const rect = card.getBoundingClientRect();
      spawnPuff(rect.left + rect.width / 2, rect.top + rect.height / 2, ["💗", "✨", "💜", "🌸"], 6);
    }

    const total = openedReasons.size;
    cardsProgressEl.textContent =
      total === reasonCards.length
        ? "All 5 notes opened — you're my whole heart 🥹"
        : `${total} of ${reasonCards.length} notes opened 💗`;
    cardsProgressEl.classList.remove("is-pop");
    void cardsProgressEl.offsetWidth;
    cardsProgressEl.classList.add("is-pop");
  });
});

// Editable "Days of being grateful for you" counter
function getStoredStartDate() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_DATE);
    if (saved && /^\d{4}-\d{2}-\d{2}$/.test(saved)) return saved;
  } catch (_) {}
  return DEFAULT_START_DATE;
}

function renderDaysCounter() {
  const dateStr = getStoredStartDate();
  const [y, m, d] = dateStr.split("-").map(Number);
  const start = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.max(0, Math.floor((today - start) / 86400000));

  daysCountEl.textContent = diffDays.toLocaleString();
  const formatted = start.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
  sinceDateLabelEl.textContent = `since ${formatted}`;
  startDateInput.value = dateStr;
}

editDateBtn.addEventListener("click", () => {
  dateEditor.classList.toggle("is-hidden");
});

saveDateBtn.addEventListener("click", () => {
  const val = startDateInput.value;
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    try { localStorage.setItem(STORAGE_KEY_DATE, val); } catch (_) {}
    renderDaysCounter();
    dateEditor.classList.add("is-hidden");
    const rect = saveDateBtn.getBoundingClientRect();
    spawnPuff(rect.left + rect.width / 2, rect.top, ["💗", "✨"], 5);
  }
});

/* ==========================================================================
   7. PAGE 4: ROMANTIC ENVELOPE ANIMATION
   ========================================================================== */
promiseEnvelope.addEventListener("click", () => {
  envelopeOpened = !envelopeOpened;
  promiseEnvelope.classList.toggle("is-open", envelopeOpened);
  promiseEnvelope.setAttribute("aria-expanded", String(envelopeOpened));
  envelopeStage.classList.toggle("is-opened", envelopeOpened);
  promiseReadCard.classList.toggle("is-visible", envelopeOpened);
  envelopeHint.textContent = envelopeOpened
    ? "Tap the envelope again to tuck it safely inside 🤍"
    : "Tap the wax heart seal to open your envelope";

  if (envelopeOpened) {
    MusicBox.playHappyChime();
    const rect = promiseEnvelope.getBoundingClientRect();
    spawnPuff(rect.left + rect.width / 2, rect.top + 30, ["💌", "💗", "✨", "🌸", "🤍"], 10);
  }
});

/* ==========================================================================
   8. PAGE 5: PLAYFUL DODGING "I NEED A LITTLE TIME" EASTER EGG
   (Dodges mischievously for 6 attempts, then respectfully settles so
    both buttons genuinely work!)
   ========================================================================== */
function resetDodgeButtonPosition() {
  btnTime.classList.remove("is-escaping", "is-wobble");
  btnTime.style.left = "";
  btnTime.style.top = "";
}

function escapeDodgeButton() {
  if (currentPage !== 5 || dodgeExhausted || dodgeLocked) return;
  if (!celebrationOverlay.classList.contains("is-hidden")) return;
  if (!timeResponseCard.classList.contains("is-hidden")) return;
  const now = Date.now();
  if (now - lastDodgeAt < 230) return; // Prevents frantic jitter
  lastDodgeAt = now;

  // Leave a cute puff at the old position
  const oldRect = btnTime.getBoundingClientRect();
  spawnPuff(oldRect.left + oldRect.width / 2, oldRect.top + oldRect.height / 2, ["🥺", "💗", "✨", "🙈"], 4);

  dodgeCount++;

  if (dodgeCount > MAX_PLAYFUL_DODGES) {
    // Respectful ending: let her actually click it if she truly wants time
    dodgeExhausted = true;
    resetDodgeButtonPosition();
    btnTime.textContent = "I really need a little time 🥺";
    dodgeWhisper.textContent = "Okay okay… I'll stop running away. Your feelings always come first. 🤍";
    return;
  }

  dodgeWhisper.textContent = DODGE_CAPTIONS[dodgeCount - 1] || "Hehe nope! 🥺";

  // Make sure it sits cleanly inside visible viewport margins
  const bw = Math.max(oldRect.width, 190);
  const bh = Math.max(oldRect.height, 48);
  const padX = 16;
  const padTop = 70; // Stay below topbar music button
  const padBottom = 88; // Stay above bottom dot nav

  const maxX = Math.max(padX, width - bw - padX);
  const maxY = Math.max(padTop, height - bh - padBottom);

  const yesRect = btnYes.getBoundingClientRect();
  const questionEl = document.querySelector(".final-question");
  const teddyEl = document.querySelector(".teddy-stage");
  const avoidRects = [yesRect];
  if (questionEl) avoidRects.push(questionEl.getBoundingClientRect());
  if (teddyEl) avoidRects.push(teddyEl.getBoundingClientRect());

  const overlapsAny = (cx, cy, margin = 12) =>
    avoidRects.some(
      (r) =>
        cx < r.right + margin &&
        cx + bw > r.left - margin &&
        cy < r.bottom + margin &&
        cy + bh > r.top - margin
    );

  let nextX = padX;
  let nextY = Math.min(maxY, Math.max(padTop, yesRect.bottom + 18));

  for (let attempt = 0; attempt < 45; attempt++) {
    const cx = padX + Math.random() * Math.max(10, maxX - padX);
    const cy = padTop + Math.random() * Math.max(10, maxY - padTop);
    const dist = Math.hypot(cx - oldRect.left, cy - oldRect.top);
    const margin = attempt < 25 ? 16 : 4;
    if (!overlapsAny(cx, cy, margin) && (dist > 90 || attempt > 28)) {
      nextX = cx;
      nextY = cy;
      break;
    }
  }

  // First escape locks current position so CSS transitions smoothly from its spot!
  if (!btnTime.classList.contains("is-escaping")) {
    btnTime.style.left = `${oldRect.left}px`;
    btnTime.style.top = `${oldRect.top}px`;
    btnTime.classList.add("is-escaping");
    // Force layout flush before jumping to the new coordinates
    void btnTime.offsetWidth;
  }

  btnTime.style.left = `${Math.round(nextX)}px`;
  btnTime.style.top = `${Math.round(nextY)}px`;

  btnTime.classList.remove("is-wobble");
  void btnTime.offsetWidth;
  btnTime.classList.add("is-wobble");
  MusicBox.playSoftPop();
}

// Desktop: jump away whenever cursor gets close
document.addEventListener("mousemove", (e) => {
  if (currentPage !== 5 || dodgeExhausted || dodgeLocked) return;
  if (!celebrationOverlay.classList.contains("is-hidden")) return;
  if (!timeResponseCard.classList.contains("is-hidden")) return;

  const rect = btnTime.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = e.clientX - cx;
  const dy = e.clientY - cy;
  const dist = Math.hypot(dx, dy);

  const proximityThreshold = Math.max(rect.width, rect.height) * 0.62 + 34;
  if (dist < proximityThreshold) {
    escapeDodgeButton();
  }
});

// Desktop hover fallback
btnTime.addEventListener("mouseenter", () => {
  if (!dodgeExhausted && !dodgeLocked) escapeDodgeButton();
});

// Mobile touch: dodge mischievously on tap while playful attempts remain
btnTime.addEventListener("touchstart", (e) => {
  if (!dodgeExhausted && !dodgeLocked) {
    e.preventDefault();
    escapeDodgeButton();
  }
}, { passive: false });

btnTime.addEventListener("click", (e) => {
  if (!dodgeExhausted) {
    e.preventDefault();
    escapeDodgeButton();
    return;
  }
  // Respectful genuine response
  resetDodgeButtonPosition();
  choiceButtons.classList.add("is-hidden");
  dodgeWhisper.textContent = "";
  timeResponseCard.classList.remove("is-hidden");
  const rect = timeResponseCard.getBoundingClientRect();
  spawnPuff(rect.left + rect.width / 2, rect.top + 30, ["🤍", "💜", "🌸"], 6);
});

/* ==========================================================================
   9. "OF COURSE, BABYYY 💗" CELEBRATION
   ========================================================================== */
function triggerCelebration() {
  dodgeLocked = true;
  resetDodgeButtonPosition();
  celebrationOverlay.classList.remove("is-hidden");
  MusicBox.playHappyChime();
  launchCelebrationBurst(3);
}

btnYes.addEventListener("click", triggerCelebration);
timeToYesBtn.addEventListener("click", triggerCelebration);

moreConfettiBtn.addEventListener("click", () => {
  MusicBox.playHappyChime();
  launchCelebrationBurst(2);
});

function replayWholeLetter() {
  dodgeLocked = true;
  celebrationOverlay.classList.add("is-hidden");
  timeResponseCard.classList.add("is-hidden");
  choiceButtons.classList.remove("is-hidden");
  dodgeCount = 0;
  dodgeExhausted = false;
  lastDodgeAt = 0;
  dodgeWhisper.textContent = "";
  btnTime.textContent = "I need a little time 🥺";
  resetDodgeButtonPosition();

  // Reset typewriter so it types freshly on replay
  typewriterIndex = 0;
  typewriterDone = false;

  goToPage(1);
  setTimeout(() => {
    dodgeLocked = false;
  }, 600);
}

replayAllBtn.addEventListener("click", replayWholeLetter);
replayFromTimeBtn.addEventListener("click", replayWholeLetter);

/* ==========================================================================
   10. HIDDEN SECRET SURPRISE MESSAGE MODAL
   ========================================================================== */
function openSecretModal() {
  const rect = secretStar.getBoundingClientRect();
  spawnPuff(rect.left + rect.width / 2, rect.top + rect.height / 2, ["✨", "🤍", "💗", "⭐"], 10);
  MusicBox.playHappyChime();
  secretModal.classList.remove("is-hidden");
}

function closeSecretModal() {
  secretModal.classList.add("is-hidden");
}

secretStar.addEventListener("click", openSecretModal);
secretCloseBtn.addEventListener("click", closeSecretModal);
secretBackdrop.addEventListener("click", closeSecretModal);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeSecretModal();
  }
});

/* Subtle sparkle trail on gentle pointer taps anywhere */
document.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button, input, a")) return;
  spawnPuff(e.clientX, e.clientY, ["✨", "💗", "🌸"], 3);
});

/* Keep dodging button inside screen if viewport rotates/resizes */
window.addEventListener("resize", () => {
  resizeCanvases();
  if (btnTime.classList.contains("is-escaping")) {
    const rect = btnTime.getBoundingClientRect();
    const clampedX = Math.max(16, Math.min(rect.left, width - rect.width - 16));
    const clampedY = Math.max(72, Math.min(rect.top, height - rect.height - 90));
    btnTime.style.left = `${clampedX}px`;
    btnTime.style.top = `${clampedY}px`;
  }
});

/* Boot! */
resizeCanvases();
initAmbient();
animateAmbient();
renderDaysCounter();
updateDots();
