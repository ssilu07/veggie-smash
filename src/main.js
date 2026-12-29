import './style.css';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { createPhysicsWorld, detectClosedCircle, getStrokeMaterial, LIVELY, STAGE_W, STAGE_H, STROKE_WIDTH } from './physics.js';
import { LEVELS, WORLDS, getLevelById, getWorldForLevel } from './levels.js';
import { BRUSH_SKINS, getSkinById, renderStyledStroke } from './skins.js';
import { drawFace, drawVeggieBody, getVeggieLook } from './veggies.js';
import { drawBlades, drawFan, drawGlassPane, drawOilCoat, drawWeight } from './mechanics-art.js';
import { recordCanvas, shareClip } from './share.js';
import { storage } from './storage.js';
import { audio } from './audio.js';
import {
  initializeAds,
  setAdStatusHandler,
  showRewardedAd,
  maybeShowInterstitialOnTransition,
} from './ads.js';

const OUTLINE = '#1E2430';
const SETTLE_DURATION = 2.0;
const MIN_INK_TO_DRAW = 12;

// ==================== DOM REFERENCES ====================
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const ambientBg = document.getElementById('ambient-bg');

const titleScreen = document.getElementById('title-screen');
const hud = document.getElementById('hud');
const toastEl = document.getElementById('toast');

const titleCoinsEl = document.getElementById('title-coins');
const titleStarsEl = document.getElementById('title-stars');
const playLevelNumEl = document.getElementById('play-level-num');
const dailyDot = document.getElementById('daily-dot');

const hudWorldEmoji = document.getElementById('hud-world-emoji');
const hudLevelNum = document.getElementById('hud-level-num');
const hudLevelTitle = document.getElementById('hud-level-title');
const hudCoins = document.getElementById('hud-coins');
const inkFill = document.getElementById('ink-fill');
const markerStar2 = document.getElementById('marker-star2');
const markerStar3 = document.getElementById('marker-star3');
const hudTargetsLeft = document.getElementById('hud-targets-left');
const settlePill = document.getElementById('settle-pill');
const settleTimeEl = document.getElementById('settle-time');
const btnExtraInk = document.getElementById('btn-extra-ink');
const btnMute = document.getElementById('btn-mute');
const btnUndo = document.getElementById('btn-undo');
const toolDock = document.getElementById('tool-dock');
const hudTimerText = document.getElementById('hud-timer-text');
const hudComboPill = document.getElementById('hud-combo-pill');
const hudFeverPill = document.getElementById('hud-fever-pill');
const hudFeverLabel = document.getElementById('hud-fever-label');
const hudFeverFill = document.getElementById('hud-fever-fill');

const modalWin = document.getElementById('modal-win');
const modalFail = document.getElementById('modal-fail');
const modalLevels = document.getElementById('modal-levels');
const modalShop = document.getElementById('modal-shop');
const modalDaily = document.getElementById('modal-daily');
const modalSettings = document.getElementById('modal-settings');

// ==================== GAME STATE ====================
let screen = 'title'; // 'title' | 'playing' | 'won' | 'failed'
let currentLevelId = Math.min(LEVELS.length, storage.getHighestUnlocked());
let currentLevel = getLevelById(currentLevelId);
let currentWorld = getWorldForLevel(currentLevel);

let inkMax = currentLevel.inkBudget;
let inkRemaining = inkMax;
let inkLowWarned = false;
/** Early levels teach the game, so their hints are free. Later ones use the Hint button. */
const FREE_HINT_LEVELS = 5;
let showHint = false;
let hasDrawnThisAttempt = false;
let extraInkUsed = false;

let settleCountdown = 0;
let stillTimer = 0;
let winDelayTimer = 0;
let failDelayTimer = 0;
let pendingFailReason = null;

let isDrawing = false;
let activePointerId = null;
let drawPoints = [];
let inkBeforeStroke = 0;
/** What happened this attempt, by physics step, so a win can be replayed. */
let runLog = { events: [], winStep: 0 };
let replay = null; // { next, recorder } while a replay is on screen
let clip = null; // recorded video of the last replay
let lastBlockedToastAt = 0;
let lastDustAt = -1;

let collectedCoinsThisRun = [];
let comboCount = 0;
let maxComboThisRun = 0;
let lastSmashTime = 0;
const CHAIN_WINDOW = 2.1;
let chainCount = 0;
let chainTimer = 0;
let maxChainThisRun = 0;
let chainBonusCoins = 0;
let strokeCountThisRun = 0;
let attemptTimer = 0;
let timerDisplayTick = 0;
let activeMaterial = 'steel';
let winStreak = 0;
let coinRollRaf = null;

// FX & Juice
let hitstopTimer = 0;
let hitFlashFrames = 0;
let shakeMag = 0;
let slowMoTimer = 0;
let slowMoDuration = 0.55;
let camZoom = 1;
let camFocusX = STAGE_W / 2;
let camFocusY = STAGE_H / 2;
let globalTime = 0;
let toastTimer = null;
let particles = [];
let popups = [];
let speechBubbles = [];
let decals = [];
let confetti = [];
let steamPuffs = [];
let shockwaves = [];
let cratePieces = [];
let veggieChunks = [];
let soupArcs = [];
let blockedPulses = [];
let splats = []; // veggies caught mid-squash, about to burst
let drips = [];
let activeWorldTab = 0;

// ==================== PHYSICS WORLD ====================
const physics = createPhysicsWorld({
  onVeggieSmash: handleVeggieSmash,
  onVeggieSoup: handleVeggieSoup,
  onVeggieEscaped: handleVeggieEscaped,
  onVeggieSqueak: handleVeggieSqueak,
  onCrateCrack: handleCrateCrack,
  onCrateShatter: handleCrateShatter,
  onEggWarn: handleEggWarn,
  onEggCrack: handleEggCrack,
  onBombArm: handleBombArm,
  onBombExplode: handleBombExplode,
  onJellyBounce: handleJellyBounce,
  onBounceStrokeHit: handleBounceStrokeHit,
  onMaterialImpact: handleMaterialImpact,
  onStrokeMaterialHit: handleStrokeMaterialHit,
  onCoinCollect: handleCoinCollect,
  onMaterialThud: (material, intensity, impactPos) => audio.materialThud(material, intensity, impactPos),
  onCrateClatter: (intensity) => audio.crateClatter(intensity),
  onSeesawCreak: (angularSpeed) => audio.seesawCreak(angularSpeed),
  onFallWhistle: (speed) => audio.fallWhistle(speed),
  onVeggieGulp: () => audio.veggieGulp(),
  onWoodThud: (intensity) => audio.materialThud(currentWorld?.material || 'wood', intensity),
  onVeggieHurt: handleVeggieHurt,
  onChiliBlast: handleChiliBlast,
  onRopeCut: handleRopeCut,
  onGlassBreak: handleGlassBreak,
  onBeforeStep: playReplayEvents,
});

// ==================== CANVAS DPR SETUP ====================
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  canvas.width = Math.round(STAGE_W * dpr);
  canvas.height = Math.round(STAGE_H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // Shrink the HUD along with the stage on small screens
  const frame = canvas.parentElement;
  frame.style.setProperty('--ui-scale', String(Math.min(1, frame.clientWidth / 400)));
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// ==================== TOAST HELPER ====================
function showToast(message, durationMs = 1500) {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, durationMs);
}

setAdStatusHandler((msg) => showToast(msg, 900));

// ==================== HUD & META REFRESH ====================
function refreshTitleMeta() {
  titleCoinsEl.textContent = String(storage.coins);
  titleStarsEl.textContent = String(storage.getTotalStars());
  playLevelNumEl.textContent = String(Math.min(LEVELS.length, storage.getHighestUnlocked()));
  dailyDot.classList.toggle('hidden', !storage.canClaimDailyReward());
  btnMute.classList.toggle('is-muted', audio.isMuted());
  document.getElementById('toggle-sound').classList.toggle('active', !audio.isMuted());
  document.getElementById('toggle-sound').textContent = audio.isMuted() ? 'OFF' : 'ON';
  document.getElementById('toggle-haptics').classList.toggle('active', storage.isHapticsEnabled());
  document.getElementById('toggle-haptics').textContent = storage.isHapticsEnabled() ? 'ON' : 'OFF';

  // Rank & XP bar
  const rank = storage.getRankInfo();
  const rankBadge = document.getElementById('title-rank-badge');
  const xpText = document.getElementById('title-xp-text');
  const rankFill = document.getElementById('title-rank-fill');
  if (rankBadge) {
    rankBadge.textContent = `LVL ${rank.level} • ${rank.title}`;
    rankBadge.style.color = rank.color;
  }
  if (xpText) {
    xpText.textContent = rank.nextTitle === 'MAX' ? `${rank.xp} XP • MAX` : `${rank.xp} / ${rank.nextXp} XP`;
  }
  if (rankFill) {
    rankFill.style.width = `${Math.round(rank.progress * 100)}%`;
  }

  // Daily Bounties list
  const bountyList = document.getElementById('bounty-list');
  if (bountyList) {
    const items = storage.ensureDailyBounties();
    bountyList.innerHTML = items.map((b) => {
      const pct = Math.min(100, Math.round((b.progress / b.target) * 100));
      return `
        <div class="bounty-item ${b.claimed ? 'done' : ''}">
          <div class="bounty-item-row">
            <span>${b.claimed ? '✓ ' : ''}${b.label}</span>
            <span class="bounty-reward">${b.claimed ? 'CLAIMED' : `${b.progress}/${b.target} • +${b.rewardCoins}◆`}</span>
          </div>
          <div class="bounty-progress-track">
            <div class="bounty-progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    }).join('');
  }
}

function selectMaterial(materialId) {
  activeMaterial = materialId === 'anvil' || materialId === 'bounce' ? materialId : 'steel';
  hud.dataset.material = activeMaterial;
  if (toolDock) {
    toolDock.querySelectorAll('.tool-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.material === activeMaterial);
    });
  }
  audio.uiClick();
}

function updateHud() {
  hudWorldEmoji.textContent = currentWorld.emoji;
  hudLevelNum.textContent = String(currentLevel.id);
  hudLevelTitle.textContent = currentLevel.title;
  hudCoins.textContent = String(storage.coins);

  const pct = Math.max(0, Math.min(100, (inkRemaining / inkMax) * 100));
  inkFill.style.width = `${pct}%`;
  inkFill.classList.toggle('low', pct < 22);

  const s2Pct = Math.min(96, Math.max(4, (currentLevel.star2 / currentLevel.inkBudget) * 100));
  const s3Pct = Math.min(96, Math.max(4, (currentLevel.star3 / currentLevel.inkBudget) * 100));
  markerStar2.style.left = `${s2Pct}%`;
  markerStar3.style.left = `${s3Pct}%`;
  markerStar2.classList.toggle('lost', inkRemaining < currentLevel.star2);
  markerStar3.classList.toggle('lost', inkRemaining < currentLevel.star3);

  const remaining = getRemainingVeggieCount();
  hudTargetsLeft.textContent = String(remaining);

  if (settleCountdown > 0 && screen === 'playing' && remaining > 0) {
    settlePill.classList.remove('hidden');
    settleTimeEl.textContent = settleCountdown.toFixed(1);
  } else {
    settlePill.classList.add('hidden');
  }

  const outOfInk = inkRemaining < MIN_INK_TO_DRAW && remaining > 0 && screen === 'playing';
  btnExtraInk.classList.toggle('hidden', !outOfInk || extraInkUsed);
  btnUndo.classList.toggle('hidden', physics.entities.strokes.length === 0 || screen !== 'playing');

  const protectPill = document.getElementById('hud-protect-pill');
  if (protectPill) {
    const eggCount = physics.entities.eggs ? physics.entities.eggs.filter((e) => !e.cracked).length : 0;
    protectPill.classList.toggle('hidden', eggCount === 0);
  }

  const hintAdBadge = document.getElementById('hint-ad-badge');
  if (hintAdBadge) {
    hintAdBadge.classList.toggle('hidden', showHint || currentLevel.id <= FREE_HINT_LEVELS);
  }
}

function getRemainingVeggieCount() {
  return physics.entities.veggies.filter((v) => !v.smashed).length;
}

function computeStars() {
  if (inkRemaining >= currentLevel.star3) return 3;
  if (inkRemaining >= currentLevel.star2) return 2;
  return 1;
}

/** One-time introductions, shown the first time a level contains each thing. */
const TIPS = [
  { id: 'pumpkin', text: '👑 BOSS! The Pumpkin King takes 3 hits', has: (l) => l.veggies.some((v) => v.type === 'pumpkin') },
  { id: 'rope', text: '✂️ Draw a line across the rope to cut it', has: (l) => l.weights?.length },
  { id: 'glass', text: '🪟 Glass breaks under a heavy hit', has: (l) => l.platforms.some((p) => p.glass) },
  { id: 'blades', text: '🔪 Push veggies onto the knives', has: (l) => l.blades?.length },
  { id: 'oil', text: '🛢️ Oil is slippery. Everything slides!', has: (l) => l.platforms.some((p) => p.oil) },
  { id: 'fan', text: '💨 Fans blow your drawings around', has: (l) => l.fans?.length },
  { id: 'blast', text: '🌶️ Chilies explode when they pop', has: (l) => l.lively & LIVELY.blast && l.veggies.some((v) => v.type === 'chili') },
  { id: 'peel', text: '🧅 Onions peel first, then crunch', has: (l) => l.lively & LIVELY.peel && l.veggies.some((v) => v.type === 'onion') },
  { id: 'runner', text: '🍅 Tomatoes run from danger now!', has: (l) => l.lively & LIVELY.runner && l.veggies.some((v) => v.type === 'tomato') },
];

function showLevelTip() {
  const seen = storage.state.seenTips || [];
  const tip = TIPS.find((t) => !seen.includes(t.id) && t.has(currentLevel));
  if (tip) {
    storage.state.seenTips = [...seen, tip.id];
    storage.save();
    showToast(tip.text, 3000);
  } else if (physics.entities.eggs.length > 0) {
    showToast('🥚 Save the Egg! Don\'t break it!', 2200);
  }
}

// ==================== LEVEL LOADING ====================
/** Clears everything that belongs to one attempt, including effects on screen. */
function resetAttempt() {
  settleCountdown = 0;
  stillTimer = 0;
  winDelayTimer = 0;
  failDelayTimer = 0;
  pendingFailReason = null;
  collectedCoinsThisRun = [];
  comboCount = 0;
  maxComboThisRun = 0;
  lastSmashTime = 0;
  chainCount = 0;
  chainTimer = 0;
  maxChainThisRun = 0;
  chainBonusCoins = 0;
  strokeCountThisRun = 0;
  attemptTimer = 0;
  timerDisplayTick = 0;
  isDrawing = false;
  drawPoints = [];
  hitstopTimer = 0;
  hitFlashFrames = 0;
  shakeMag = 0;
  slowMoTimer = 0;
  camZoom = 1;
  camFocusX = STAGE_W / 2;
  camFocusY = STAGE_H / 2;
  particles = [];
  popups = [];
  speechBubbles = [];
  decals = [];
  confetti = [];
  steamPuffs = [];
  shockwaves = [];
  cratePieces = [];
  veggieChunks = [];
  soupArcs = [];
  blockedPulses = [];
  splats = [];
  drips = [];
  if (coinRollRaf) cancelAnimationFrame(coinRollRaf);
}

function startLevel(levelId, keepHint = false) {
  if (replay) stopReplay();
  runLog = { events: [], winStep: 0 };
  clip = null;
  currentLevelId = Math.max(1, Math.min(LEVELS.length, levelId));
  currentLevel = getLevelById(currentLevelId);
  currentWorld = getWorldForLevel(currentLevel);
  document.documentElement.style.setProperty('--world-floor', currentWorld.bgBottom || '#FCE8CD');

  ambientBg.style.background = currentWorld.backdropCss || 'radial-gradient(circle at 20% 20%, #FFE6C7 0%, #F4CEAA 45%, #D9A782 100%)';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', currentWorld.bgTop || '#FFF8EB');

  inkMax = currentLevel.inkBudget;
  inkRemaining = inkMax;
  inkLowWarned = false;
  extraInkUsed = false;
  hasDrawnThisAttempt = false;
  showHint = keepHint || currentLevel.id <= FREE_HINT_LEVELS;
  resetAttempt();

  const alreadyCollected = storage.state.collectedCoins[currentLevel.id] || [];
  physics.loadLevel(currentLevel, alreadyCollected, currentWorld.material || 'wood');
  if (!keepHint) showLevelTip();

  closeAllModals();
  titleScreen.classList.add('hidden');
  hud.classList.remove('hidden');
  toolDock?.classList.remove('hidden');
  hudComboPill?.classList.add('hidden');
  hudFeverPill?.classList.add('hidden');
  if (hudTimerText) hudTimerText.textContent = '0.0s';
  screen = 'playing';
  updateHud();
  refreshTitleMeta();
}

function goHome() {
  audio.uiClick();
  audio.stopScribble();
  isDrawing = false;
  drawPoints = [];
  closeAllModals();
  hud.classList.add('hidden');
  toolDock?.classList.add('hidden');
  titleScreen.classList.remove('hidden');
  screen = 'title';
  refreshTitleMeta();
}

// ==================== REPLAY ====================
const REPLAY_LEAD_STEPS = 34; // how long before a line lands it is seen being drawn
const REPLAY_TAIL_STEPS = 85; // how long to linger after the last smash

/** Physics is deterministic, so replaying the same lines at the same steps repeats the run. */
function startReplay() {
  if (screen !== 'won' || !runLog.events.length) return;
  audio.uiClick();
  resetAttempt();
  confetti = [];
  physics.loadLevel(currentLevel, [], currentWorld.material || 'wood');
  closeAllModals();
  hud.classList.add('hidden');
  toolDock?.classList.add('hidden');
  replay = { next: 0, recorder: recordCanvas(canvas) };
  screen = 'playing';
}

function playReplayEvents(step) {
  if (!replay) return;
  while (replay.next < runLog.events.length && runLog.events[replay.next].step === step) {
    const evt = runLog.events[replay.next++];
    if (evt.undo) {
      physics.undoLastStroke();
    } else {
      physics.createStrokeBody(evt.points, evt.skinId, 0, evt.material);
      audio.dropWhoosh(140);
    }
  }
}

/** Skips the waiting, then slows right down as the last hit lands. */
function getReplaySpeed() {
  const step = physics.getStepCount();
  const next = runLog.events[replay.next];
  const toWin = runLog.winStep - step;
  if (toWin <= 24 && toWin > -4) return 0.32;
  if (next && next.step - step > REPLAY_LEAD_STEPS) return 4;
  return 1;
}

function drawReplayOverlay() {
  const next = runLog.events[replay.next];
  const wait = next ? next.step - physics.getStepCount() : Infinity;
  if (next?.points && wait <= REPLAY_LEAD_STEPS) {
    const mat = getStrokeMaterial(next.material);
    const shown = Math.ceil(next.points.length * Math.min(1, 1 - (wait - 4) / REPLAY_LEAD_STEPS));
    if (shown > 1) {
      renderStyledStroke(ctx, next.points.slice(0, shown), STROKE_WIDTH * mat.widthScale, mat.overrideSkin || getSkinById(next.skinId), globalTime, true);
    }
  }
  ctx.save();
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 26px Fredoka, Nunito, sans-serif';
  ctx.strokeText('VEGGIE SMASH', STAGE_W / 2, 46);
  ctx.fillText('VEGGIE SMASH', STAGE_W / 2, 46);
  ctx.font = '700 17px Fredoka, Nunito, sans-serif';
  ctx.lineWidth = 5;
  ctx.fillStyle = '#FFD147';
  ctx.strokeText(`LEVEL ${currentLevel.id}`, STAGE_W / 2, 72);
  ctx.fillText(`LEVEL ${currentLevel.id}`, STAGE_W / 2, 72);
  ctx.restore();
}

/** Ends playback and resolves with the recorded clip, if there is one. */
function stopReplay() {
  const { recorder } = replay;
  replay = null;
  return recorder ? recorder.stop() : Promise.resolve(null);
}

async function finishReplay({ keepClip = true } = {}) {
  if (!replay) return;
  const pending = stopReplay();
  const levelId = currentLevel.id;
  screen = 'won';
  hud.classList.remove('hidden');
  modalWin.classList.remove('hidden');
  updateHud();
  const recorded = await pending;
  if (keepClip && screen === 'won' && currentLevel.id === levelId) {
    clip = recorded;
    updateClipButton();
  }
}

function updateClipButton() {
  document.getElementById('btn-win-clip').textContent = clip ? '📤 SHARE' : '🎬 REPLAY';
}

function undoStroke() {
  if (screen !== 'playing' || replay || pendingFailReason) return;
  const refunded = physics.undoLastStroke();
  if (refunded <= 0) return;
  runLog.events.push({ step: physics.getStepCount(), undo: true });
  audio.tabSwitch();
  inkRemaining = Math.min(inkMax, inkRemaining + refunded);
  if (inkRemaining / inkMax >= 0.25) inkLowWarned = false;
  strokeCountThisRun = Math.max(0, strokeCountThisRun - 1);
  settleCountdown = 0;
  updateHud();
}

function closeAllModals() {
  modalWin.classList.add('hidden');
  modalFail.classList.add('hidden');
  modalLevels.classList.add('hidden');
  modalShop.classList.add('hidden');
  modalDaily.classList.add('hidden');
  modalSettings.classList.add('hidden');
}

// ==================== PHYSICS EVENT CALLBACKS ====================
const PANIC_LINES = ['NO!', 'OH!', 'WAIT!', 'PLS!', 'EEP!', 'HELP!', 'RUN!'];
const TAUNT_LINES = ['HA HA!', 'MISSED!', 'TOO EASY!', 'NICE TRY!', 'STILL HERE!'];
const RELIEF_LINES = ['PHEW!', 'SO CLOSE!', 'THANKS!'];
const pickLine = (lines) => lines[Math.floor(Math.random() * lines.length)];

function spawnSpeechBubble(veggie, forcedText = null) {
  if (!veggie || veggie.smashed || !veggie.body) return;
  const now = globalTime;
  if (!forcedText && now - (veggie.lastBubbleAt || -10) < 2.2) return;
  veggie.lastBubbleAt = now;
  const text = forcedText || pickLine(PANIC_LINES);
  // Avoid duplicate bubbles stacked on the same veggie
  speechBubbles = speechBubbles.filter((b) => b.veggie !== veggie);
  speechBubbles.push({
    veggie,
    x: veggie.body.position.x,
    y: veggie.body.position.y - veggie.radius - 26,
    text,
    life: 1.45,
    maxLife: 1.45,
  });
  audio.veggiePanicBeep(veggie.type);
}

function triggerSlowMoFinalHit(x, y) {
  slowMoDuration = 0.56;
  slowMoTimer = slowMoDuration;
  camFocusX = Math.max(STAGE_W * 0.22, Math.min(STAGE_W * 0.78, x));
  camFocusY = Math.max(STAGE_H * 0.24, Math.min(STAGE_H * 0.78, y));
  audio.slowMoFinalHit();
  spawnShockwave(x, y, 128, '#FFD147');
}

function registerChainEvent(x, y) {
  if (chainTimer > 0) {
    chainCount += 1;
  } else {
    chainCount = 1;
  }
  chainTimer = CHAIN_WINDOW;
  maxChainThisRun = Math.max(maxChainThisRun, chainCount);
  if (chainCount >= 2) {
    chainBonusCoins += 5;
    audio.comboNote(chainCount);
    if (hudFeverPill && hudFeverLabel && hudFeverFill) {
      hudFeverLabel.textContent = `FEVER ×${chainCount}`;
      hudFeverFill.style.width = '100%';
      hudFeverPill.classList.remove('hidden');
    }
    if (chainCount >= 3) {
      spawnPopup(x, y - 48, `CHAIN ×${chainCount}! +5`, '#FF8A3D', 0.92);
    }
  }
}

function registerCombo(x, y) {
  const now = globalTime;
  if (now - lastSmashTime < 1.6) {
    comboCount += 1;
  } else {
    comboCount = 1;
  }
  maxComboThisRun = Math.max(maxComboThisRun, comboCount);
  lastSmashTime = now;
  registerChainEvent(x, y);
  if (comboCount >= 2) {
    if (chainCount < 2) {
      audio.comboNote(comboCount);
    }
    spawnPopup(x, y - 34, `COMBO ×${comboCount}!`, '#F5A623', 1.18);
    if (hudComboPill && !replay) {
      hudComboPill.textContent = `×${comboCount}`;
      hudComboPill.classList.remove('hidden');
      hudComboPill.style.animation = 'none';
      void hudComboPill.offsetWidth;
      hudComboPill.style.animation = '';
    }
    const done = replay ? [] : storage.recordBountyEvent('combo', 1);
    done.forEach((b) => showToast(`BOUNTY DONE: ${b.label} (+${b.rewardCoins}◆)`, 2200));
  }
}

function handleVeggieSmash(veggie, source, impactPoint, rel = 4, normal = { x: 0, y: -1 }) {
  if (veggie.smashed || screen !== 'playing') return;
  const x = veggie.body ? veggie.body.position.x : impactPoint.x;
  const y = veggie.body ? veggie.body.position.y : impactPoint.y;
  const angle = veggie.body?.angle ?? 0;

  physics.removeVeggie(veggie);
  const isFinalHit = getRemainingVeggieCount() === 0 && !pendingFailReason;
  registerCombo(x, y);

  hitstopTimer = isFinalHit ? 0.055 : source === 'bomb' ? 0.045 : 0.032;
  hitFlashFrames = isFinalHit ? 3 : 2;
  shakeMag = Math.max(shakeMag, isFinalHit ? 14 : source === 'bomb' ? 13 : source === 'crush' ? 9 : 7.5);
  spawnShockwave(x, y, isFinalHit ? 96 : source === 'bomb' ? 88 : 54, veggie.type === 'onion' ? '#D67CE8' : veggie.type === 'chili' ? '#FF7A2F' : '#FF5A5A');

  const isCrush = source === 'crush';
  const juice = VEGGIE_JUICE[veggie.type] || VEGGIE_JUICE.tomato;
  if (source === 'blade') {
    audio.bladeSlice();
    stainNearestBlade(x, juice.stain);
  }
  audio[juice.sound](isFinalHit ? Math.max(rel, 8) : rel, comboCount);
  // The body flattens for a few frames first, then bursts (see burstSplat)
  splats.push({
    type: veggie.type,
    radius: veggie.radius,
    x,
    y,
    angle,
    normal,
    juice,
    count: isFinalHit ? 34 : 26,
    text: isCrush ? 'SQUISHED!' : source === 'blade' ? 'SLICED!' : juice.text,
    textScale: isFinalHit ? 1.28 : isCrush ? 1.18 : 1.08,
    age: 0,
  });

  if (isFinalHit) {
    triggerSlowMoFinalHit(x, y);
  }
  relieveEggs(x, y);
  checkLevelProgress();
}

function stainNearestBlade(x, color) {
  const blade = [...physics.entities.blades].sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
  if (!blade) return;
  blade.stains += 1;
  blade.stainColor = color;
}

/** An egg that just had a close call relaxes; when the level is won they all dance. */
function relieveEggs(x, y) {
  const won = getRemainingVeggieCount() === 0;
  for (const e of physics.entities.eggs) {
    if (e.cracked || !e.body) continue;
    const near = Math.hypot(e.body.position.x - x, e.body.position.y - y) < 170;
    if (won) {
      e.dancing = true;
      spawnSpeechBubble(e, 'YAY!');
    } else if (near) {
      e.happyUntil = globalTime + 1.5;
      spawnSpeechBubble(e, pickLine(RELIEF_LINES));
    }
  }
}

function handleVeggieHurt(veggie, impactPoint, normal) {
  if (screen !== 'playing') return;
  const { x, y } = veggie.body.position;
  const juice = VEGGIE_JUICE[veggie.type];
  hitstopTimer = Math.max(hitstopTimer, 0.03);
  shakeMag = Math.max(shakeMag, veggie.type === 'pumpkin' ? 10 : 6);
  spawnDirectionalBurst(impactPoint.x, impactPoint.y, normal, juice.main, juice.light, juice.seed, 12);
  spawnShockwave(impactPoint.x, impactPoint.y, 46, juice.main);
  if (veggie.type === 'pumpkin') {
    audio.crateCrack();
    audio.tomatoSplat(3, 1);
    spawnPopup(x, y - 46, veggie.hp === 1 ? 'ONE MORE!' : `${veggie.hp} LEFT!`, '#FF9726', 1.05);
  } else {
    audio.onionCrunch(3, 1);
    spawnVeggieChunks(x, y, 'peel', normal);
    spawnPopup(x, y - 22, 'PEELED!', juice.textColor, 0.95);
  }
  spawnSpeechBubble(veggie, 'OUCH!');
}

function handleChiliBlast(x, y, radius) {
  if (screen !== 'playing') return;
  registerChainEvent(x, y);
  shakeMag = Math.max(shakeMag, 11);
  spawnShockwave(x, y, radius, '#FF7A2F');
  spawnExplosionBurst(x, y);
}

function handleRopeCut(weight, point) {
  if (screen !== 'playing') return;
  audio.ropeSnap();
  shakeMag = Math.max(shakeMag, 3);
  spawnJuiceBurst(point.x, point.y, '#D9B27A', '#F2DDB4', '#9A6B35', 9);
  spawnPopup(point.x, point.y, 'SNIP!', '#D9984A', 0.9);
}

function handleGlassBreak(pane, point) {
  if (screen !== 'playing') return;
  audio.glassBreak();
  registerChainEvent(point.x, point.y);
  hitstopTimer = Math.max(hitstopTimer, 0.035);
  shakeMag = Math.max(shakeMag, 8);
  spawnShockwave(point.x, point.y, 70, '#BDEBFA');
  spawnPopup(point.x, point.y - 16, 'CRASH!', '#4FB4D8', 1.05);
  const count = Math.min(12, Math.round(pane.w / 15));
  for (let i = 0; i < count; i++) {
    const size = 9 + Math.random() * 7;
    veggieChunks.push({
      kind: 'glass_shard',
      size,
      piece: physics.spawnDebris({
        x: pane.x - pane.w / 2 + (pane.w * (i + 0.5)) / count,
        y: pane.y,
        vx: (Math.random() - 0.5) * 220,
        vy: -60 - Math.random() * 130,
        w: size * 1.3,
        h: size * 0.9,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 16,
        life: 3 + Math.random(),
      }),
    });
  }
}

const SPLAT_SQUASH_TIME = 0.075;
const VEGGIE_JUICE = {
  tomato: { sound: 'tomatoSplat', text: 'SPLAT!', textColor: '#FF4D4F', main: '#FF3E3E', light: '#FF8F8F', seed: '#FFF0B3', stain: '#E63232', rim: '#991B1B' },
  onion: { sound: 'onionCrunch', text: 'CRUNCH!', textColor: '#B052D1', main: '#B85AC8', light: '#F2B8FF', seed: '#FFF5FF', stain: '#A34DB8', rim: '#6B2A7A' },
  pumpkin: { sound: 'tomatoSplat', text: 'KING DOWN!', textColor: '#FF8A1F', main: '#FF9726', light: '#FFC46B', seed: '#FFF3C9', stain: '#E8740E', rim: '#9C4504' },
  chili: { sound: 'chiliSizzle', text: 'SPICY!', textColor: '#FF6B2B', main: '#FF5D2A', light: '#FFD147', seed: '#3B3B45', stain: '#D9411E', rim: '#8A230D' },
};

function burstSplat(s) {
  const { x, y, juice } = s;
  spawnDirectionalBurst(x, y, s.normal, juice.main, juice.light, juice.seed, s.count);
  spawnVeggieChunks(x, y, s.type, s.normal);
  spawnPopup(x, y, s.text, juice.textColor, s.textScale);
  stampDecal(x, y, juice.stain, juice.rim, juice.seed);
  stainStrokes(x, y, juice);
}

/** Leaves juice on any drawn line close enough to be splashed. */
function stainStrokes(x, y, juice) {
  for (const s of physics.entities.strokes) {
    const { position, angle } = s.body;
    const cos = Math.cos(-angle);
    const sin = Math.sin(-angle);
    const lx = (x - position.x) * cos - (y - position.y) * sin;
    const ly = (x - position.x) * sin + (y - position.y) * cos;
    const spots = s.shape === 'circle'
      ? [{ x: lx * 0.55, y: ly * 0.55 }]
      : s.localPoints.filter((p) => Math.hypot(p.x - lx, p.y - ly) < 46);
    s.stains ??= [];
    for (const p of spots) {
      if (Math.hypot(p.x, p.y) > (s.shape === 'circle' ? s.radius : Infinity)) continue;
      s.stains.push({
        x: p.x + (Math.random() - 0.5) * 6,
        y: p.y + (Math.random() - 0.5) * 3,
        rx: 4 + Math.random() * 5,
        ry: 2.6 + Math.random() * 1.8,
        color: Math.random() < 0.7 ? juice.stain : juice.light,
      });
    }
    if (s.stains.length > 36) s.stains.splice(0, s.stains.length - 36);
  }
}

function drawStrokeStains(s) {
  if (!s.stains?.length) return;
  ctx.globalAlpha = 0.88;
  for (const st of s.stains) {
    ctx.fillStyle = st.color;
    ctx.beginPath();
    ctx.ellipse(st.x, st.y, st.rx, st.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** A veggie pancaked along the direction it was hit from. */
function drawSplat(s) {
  const t = Math.min(1, s.age / SPLAT_SQUASH_TIME);
  const flat = 1 - 0.62 * (1 - (1 - t) ** 2);
  const dir = Math.atan2(s.normal.y, s.normal.x);
  ctx.save();
  ctx.translate(s.x + s.normal.x * s.radius * (1 - flat) * 0.6, s.y + s.normal.y * s.radius * (1 - flat) * 0.6);
  ctx.rotate(dir);
  ctx.scale(flat, 1 + (1 - flat) * 0.85);
  ctx.rotate(s.angle - dir);
  drawVeggieBody(ctx, s.type, s.radius);
  drawFace(ctx, { type: s.type, scared: 1, time: globalTime });
  ctx.restore();
}

function spawnDust(x, y, power = 1) {
  const count = Math.round(6 + power * 8);
  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const life = 0.35 + Math.random() * 0.4;
    steamPuffs.push({
      x: x + side * Math.random() * 14,
      y: y - 2,
      vx: side * (30 + Math.random() * 120 * power),
      vy: -8 - Math.random() * 34,
      r: 4 + Math.random() * 6 * power,
      color: '#D9C6AA',
      life,
      maxLife: life,
    });
  }
}

function handleVeggieSqueak(veggie, ratio) {
  audio.squashSqueak(ratio);
}

function handleCrateCrack(crate, impactPoint, normal = { x: 0, y: -1 }) {
  if (screen !== 'playing') return;
  audio.crateCrack();
  shakeMag = Math.max(shakeMag, 4.5);
  spawnDirectionalBurst(impactPoint.x, impactPoint.y, normal, '#D99B58', '#F0C086', '#8C511B', 8);
}

function handleCrateShatter(crate, impactPoint, normal = { x: 0, y: -1 }) {
  if (screen !== 'playing') return;
  audio.crateShatter();
  registerChainEvent(impactPoint.x, impactPoint.y);
  hitstopTimer = Math.max(hitstopTimer, 0.025);
  shakeMag = Math.max(shakeMag, 8.5);
  spawnShockwave(impactPoint.x, impactPoint.y, 58, '#E0A45F');
  spawnDirectionalBurst(impactPoint.x, impactPoint.y, normal, '#C68642', '#E9B980', '#7D4817', 12);
  // Spawn 4 tumbling plank pieces
  for (let i = 0; i < 4; i++) {
    const angle = (Math.PI / 2) * i + (Math.random() - 0.5) * 0.6;
    const speed = 110 + Math.random() * 140;
    const w = 22 + Math.random() * 8;
    const h = 9 + Math.random() * 4;
    cratePieces.push({
      w,
      h,
      piece: physics.spawnDebris({
        x: impactPoint.x + (i % 2 === 0 ? -10 : 10),
        y: impactPoint.y + (i < 2 ? -10 : 10),
        vx: Math.cos(angle) * speed + normal.x * 95,
        vy: Math.sin(angle) * speed - 90 + normal.y * 60,
        w,
        h,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        life: 3.4 + Math.random(),
      }),
    });
  }
  spawnPopup(impactPoint.x, impactPoint.y - 10, 'SMASH!', '#D98A3A', 1.02);
}

function handleEggWarn(egg, impactPoint) {
  if (screen !== 'playing') return;
  audio.eggGrazed();
  shakeMag = Math.max(shakeMag, 5.5);
  spawnJuiceBurst(impactPoint.x, impactPoint.y, '#FFF6B8', '#FFD147', '#FFFFFF', 6);
  spawnPopup(egg.body ? egg.body.position.x : impactPoint.x, (egg.body ? egg.body.position.y : impactPoint.y) - 24, 'CLOSE!', '#FFB020', 0.96);
}

function handleBombArm(bomb) {
  if (screen !== 'playing') return;
  audio.bombFuse();
  shakeMag = Math.max(shakeMag, 3.5);
}

function handleVeggieSoup(veggie, pot) {
  if (veggie.smashed || screen !== 'playing') return;
  const x = pot.x;
  const y = pot.y - 16;
  veggie.inSoup = true;
  pot.splashAnim = 1;
  physics.removeVeggie(veggie);

  audio.soupPlop();
  spawnJuiceBurst(x, y, '#FF9E44', '#FFE0A3', '#FFFFFF', 18);
  soupArcs.push({
    x,
    y: pot.y - pot.h / 2 + 12,
    w: pot.w,
    type: veggie.type,
    life: 0.55,
    maxLife: 0.55,
  });
  for (let i = 0; i < 6; i++) {
    steamPuffs.push({
      x: x + (Math.random() - 0.5) * (pot.w * 0.6),
      y: pot.y - pot.h / 2 + 6,
      vx: (Math.random() - 0.5) * 38,
      vy: -55 - Math.random() * 45,
      r: 8 + Math.random() * 6,
      life: 0.75 + Math.random() * 0.35,
      maxLife: 1.1,
    });
  }
  spawnPopup(x, y - 14, 'SOUP!', '#2ECC71', 1.16);
  shakeMag = Math.max(shakeMag, 5);

  registerCombo(x, y);
  relieveEggs(x, y);
  if (getRemainingVeggieCount() === 0 && !pendingFailReason) {
    triggerSlowMoFinalHit(x, y);
  }
  checkLevelProgress();
}

function handleVeggieEscaped(veggie) {
  if (screen !== 'playing' || pendingFailReason) return;
  const x = veggie.body ? Math.max(54, Math.min(STAGE_W - 54, veggie.body.position.x)) : STAGE_W / 2;
  audio.blockedBuzz();
  shakeMag = Math.max(shakeMag, 8);
  spawnShockwave(x, STAGE_H - 18, 64, '#FF3B5C');
  spawnPopup(x, STAGE_H - 68, 'ESCAPED!', '#FF3B5C', 1.15);
  winDelayTimer = 0;
  settleCountdown = 0;
  pendingFailReason = 'escaped';
  failDelayTimer = 0.45;
  updateHud();
}

function handleBounceStrokeHit(strokeMeta, otherBody, intensity, impactPoint) {
  if (screen !== 'playing') return;
  const pt = impactPoint || (otherBody?.position ?? { x: strokeMeta.body.position.x, y: strokeMeta.body.position.y });
  spawnShockwave(pt.x, pt.y, 40, '#00E5B4');
  spawnJuiceBurst(pt.x, pt.y, '#00E5B4', '#B9FFF0', '#009E82', 6);
}

function handleMaterialImpact(strokeMat, surfaceMat, intensity, impactPoint) {
  if (screen !== 'playing') return;
  audio.materialImpact(strokeMat, surfaceMat, intensity);
  if (strokeMat === 'anvil' && intensity > 0.62) {
    shakeMag = Math.max(shakeMag, 5.2);
  }
  if (intensity > (strokeMat === 'anvil' ? 0.35 : 0.75) && globalTime - lastDustAt > 0.09) {
    lastDustAt = globalTime;
    spawnDust(impactPoint.x, impactPoint.y, strokeMat === 'anvil' ? 1.35 : 0.6);
  }
}

function handleStrokeMaterialHit(materialId, intensity, _impactPoint, surfaceMat = 'wood') {
  if (screen !== 'playing') return;
  audio.materialImpact(materialId, surfaceMat, intensity);
  if (materialId === 'anvil' && intensity > 0.62) {
    shakeMag = Math.max(shakeMag, 5.2);
  }
}

function handleEggCrack(egg, impactPoint) {
  if (egg.cracked || screen !== 'playing') return;
  egg.cracked = true;
  const x = egg.body ? egg.body.position.x : impactPoint.x;
  const y = egg.body ? egg.body.position.y : impactPoint.y;

  audio.eggBreak();
  hitstopTimer = 0.042;
  hitFlashFrames = 2;
  shakeMag = Math.max(shakeMag, 10.5);
  spawnShockwave(x, y, 56, '#FFD94D');
  spawnJuiceBurst(x, y, '#FFD94D', '#FFF9DB', '#F4C430', 22);
  spawnVeggieChunks(x, y, 'egg', { x: 0, y: -1 });
  spawnPopup(x, y - 10, 'CRACK!', '#FF4D4F', 1.18);

  pendingFailReason = 'egg';
  failDelayTimer = 0.65;
}

function handleBombExplode(bomb) {
  if (bomb.exploded || screen !== 'playing') return;
  const pos = physics.triggerBombExplosion(bomb);
  registerChainEvent(pos.x, pos.y);
  audio.bombBoom();
  hitstopTimer = 0.045;
  hitFlashFrames = 2;
  shakeMag = Math.max(shakeMag, 16);
  spawnShockwave(pos.x, pos.y, 138, '#FF7A2F');
  spawnShockwave(pos.x, pos.y, 92, '#FFE066');
  spawnExplosionBurst(pos.x, pos.y);
  spawnVeggieChunks(pos.x, pos.y, 'bomb', { x: 0, y: -1 });
  stampDecal(pos.x, pos.y + 12, '#2B2F38', '#14171D', '#525866', true);
  spawnPopup(pos.x, pos.y - 18, 'BOOM!', '#FF5D2A', 1.3);
}

function handleJellyBounce(jelly, intensity = 0.75) {
  if (screen !== 'playing') return;
  audio.jellyBoing(intensity);
  spawnJuiceBurst(jelly.x, jelly.y - 8, jelly.color, '#FFFFFF', '#FFE6F6', 8);
}

function handleCoinCollect(coin) {
  if (screen !== 'playing') return;
  const chainIdx = collectedCoinsThisRun.length;
  audio.coinPickup(chainIdx);
  collectedCoinsThisRun.push(coin.index);
  registerChainEvent(coin.x, coin.y);
  spawnJuiceBurst(coin.x, coin.y, '#FFD147', '#FFF6B8', '#FFAA00', 10);
  spawnPopup(coin.x, coin.y - 10, '+10', '#F5A600', 0.95);
}

function checkLevelProgress() {
  if (screen !== 'playing') return;
  const remaining = getRemainingVeggieCount();
  // A last-moment smash still counts while the survivors are gloating
  if (pendingFailReason === 'ink' && remaining === 0) pendingFailReason = null;
  if (pendingFailReason) return;
  if (remaining === 0 && winDelayTimer === 0) {
    if (!replay) runLog.winStep = physics.getStepCount();
    winDelayTimer = slowMoTimer > 0 ? 0.92 : 0.62;
    settleCountdown = 0;
  }
  updateHud();
}

function triggerWin() {
  if (screen !== 'playing' || replay) return;
  screen = 'won';
  audio.stopScribble();
  const isBoss = !!currentLevel.isBoss || currentLevel.id % 10 === 0;
  winStreak += 1;

  audio.winFanfare(isBoss);
  if (isBoss) {
    spawnConfettiBurst(130);
    setTimeout(() => { if (screen === 'won') spawnConfettiBurst(70); }, 350);
  } else {
    spawnConfettiBurst(85);
  }

  const stars = computeStars();
  const clearTime = Number(attemptTimer.toFixed(1));
  const isOneShot = strokeCountThisRun === 1;
  const isFast = clearTime <= 6.0;
  const isPerfect = stars === 3 && isOneShot;
  const bestResult = storage.recordBestTime(currentLevel.id, clearTime);

  if (isPerfect) {
    audio.perfectChime();
  }

  // XP calculation
  let xpGain = 35 + stars * 15;
  if (isOneShot) xpGain += 25;
  if (isFast) xpGain += 20;
  if (maxComboThisRun >= 2) xpGain += maxComboThisRun * 10;
  if (maxChainThisRun >= 2) xpGain += maxChainThisRun * 12;
  if (isBoss) xpGain += 40;
  const xpResult = storage.addXp(xpGain);

  // Daily bounty triggers
  const completedBounties = [
    ...storage.recordBountyEvent('clear', 1),
    ...(isOneShot ? storage.recordBountyEvent('one_shot', 1) : []),
    ...(isFast ? storage.recordBountyEvent('fast', 1) : []),
  ];
  if (xpResult.leveledUp) {
    showToast(`RANK UP: LVL ${xpResult.rank.level} ${xpResult.rank.title}!`, 2600);
  } else if (completedBounties.length > 0) {
    showToast(`BOUNTY COMPLETE: ${completedBounties[0].label} (+${completedBounties[0].rewardCoins}◆)`, 2400);
  }

  const reward = storage.recordLevelWin(currentLevel.id, stars, collectedCoinsThisRun, LEVELS.length);
  const bossBonus = isBoss ? 15 : 0;
  const extraBonus = bossBonus + chainBonusCoins;
  if (extraBonus > 0) storage.addCoins(extraBonus);
  const grandTotal = reward.totalEarned + extraBonus;

  const winRibbon = document.getElementById('win-ribbon');
  if (winRibbon) {
    winRibbon.textContent = isBoss ? 'BOSS ELIMINATED' : isPerfect ? 'FLAWLESS CLEAR' : 'TARGET CLEARED';
  }

  const winTags = document.getElementById('win-tags');
  if (winTags) {
    const tags = [];
    if (isOneShot) tags.push('<span class="win-tag gold">ONE-SHOT</span>');
    if (isFast) tags.push('<span class="win-tag teal">SPEED CLEAR</span>');
    if (maxChainThisRun >= 2) tags.push(`<span class="win-tag gold">CHAIN ×${maxChainThisRun}</span>`);
    else if (maxComboThisRun >= 2) tags.push(`<span class="win-tag gold">×${maxComboThisRun} COMBO</span>`);
    if (bestResult.isNewBest) tags.push('<span class="win-tag">NEW BEST</span>');
    winTags.innerHTML = tags.join('');
  }

  const clearTimeEl = document.getElementById('win-clear-time');
  if (clearTimeEl) clearTimeEl.textContent = `${clearTime.toFixed(1)}s`;
  const xpEarnedEl = document.getElementById('win-xp-earned');
  if (xpEarnedEl) xpEarnedEl.textContent = String(xpGain);

  toolDock?.classList.add('hidden');
  hudFeverPill?.classList.add('hidden');

  const streakPill = document.getElementById('win-streak-pill');
  const streakCount = document.getElementById('win-streak-count');
  if (streakPill && streakCount) {
    streakCount.textContent = String(winStreak);
    streakPill.classList.toggle('hidden', winStreak < 2);
  }

  document.getElementById('win-clear-coins').textContent = String(reward.clearReward);
  document.getElementById('win-star-coins').textContent = String(reward.starReward);
  document.getElementById('win-bonus-coins').textContent = String(reward.bonusReward + extraBonus);
  const totalEl = document.getElementById('win-total-coins');
  totalEl.textContent = '0';

  document.getElementById('win-star-row').classList.toggle('hidden', reward.starReward === 0);
  document.getElementById('win-bonus-row').classList.toggle('hidden', reward.bonusReward + extraBonus === 0);

  const starEls = modalWin.querySelectorAll('.win-star');
  starEls.forEach((el) => el.classList.remove('earned'));

  updateClipButton();
  modalWin.classList.remove('hidden');
  updateHud();
  refreshTitleMeta();

  // Animated coin counter roll-up (+0 -> +grandTotal)
  const rollStart = performance.now();
  const rollDuration = 680;
  let lastTickVal = 0;
  function rollStep(now) {
    const t = Math.max(0, Math.min(1, (now - rollStart) / rollDuration));
    const eased = 1 - Math.pow(1 - t, 3);
    const currentVal = Math.round(grandTotal * eased);
    totalEl.textContent = String(currentVal);
    if (currentVal > lastTickVal && t < 1) {
      lastTickVal = currentVal;
      audio.coinTick();
    }
    if (t < 1 && screen === 'won') {
      coinRollRaf = requestAnimationFrame(rollStep);
    } else {
      totalEl.textContent = String(grandTotal);
    }
  }
  coinRollRaf = requestAnimationFrame(rollStep);

  // Pop stars sequentially with sparkle chime
  for (let i = 0; i < stars; i++) {
    setTimeout(() => {
      if (screen !== 'won') return;
      starEls[i]?.classList.add('earned');
      audio.starPop(i);
    }, 220 + i * 240);
  }

  const nextBtn = document.getElementById('btn-win-next');
  nextBtn.innerHTML = currentLevel.id < LEVELS.length
    ? '<span>NEXT LEVEL</span><span>▶</span>'
    : '<span>PLAY AGAIN</span><span>🎉</span>';
}

/** Out of ink: the survivors get a moment to gloat before the result card. */
function startGloating() {
  pendingFailReason = 'ink';
  failDelayTimer = 1.15;
  for (const v of physics.entities.veggies) {
    if (v.smashed || !v.body) continue;
    v.gloating = true;
    spawnSpeechBubble(v, pickLine(TAUNT_LINES));
  }
  showToast('Tap to retry', 1100);
}

function triggerFail(reason = 'ink') {
  if (screen !== 'playing' || replay) return;
  screen = 'failed';
  toastEl.classList.add('hidden');
  winStreak = 0;
  audio.stopScribble();
  audio.failTrombone();

  const ribbon = document.getElementById('fail-ribbon');
  const emoji = document.getElementById('fail-emoji');
  const msg = document.getElementById('fail-message');

  toolDock?.classList.add('hidden');
  const remaining = getRemainingVeggieCount();
  const total = physics.entities.veggies.length;
  const lastHp = physics.entities.veggies.find((v) => !v.smashed)?.hp;
  if (reason === 'ink' && remaining === 1 && (total > 1 || lastHp < physics.entities.veggies[0].maxHp)) {
    ribbon.textContent = 'SO CLOSE!';
    emoji.textContent = '🤏';
    msg.textContent = lastHp === 1 ? 'One more hit and it was yours!' : 'Just 1 veggie left. One more try?';
  } else if (reason === 'escaped') {
    ribbon.textContent = 'TARGET ESCAPED';
    emoji.textContent = '⚠';
    msg.textContent = 'Keep the target inside or crush it before it falls!';
  } else if (reason === 'egg') {
    ribbon.textContent = 'EGG BREACHED';
    emoji.textContent = '⚠';
    msg.textContent = 'Golden Egg cracked. Adjust angle or switch to BOUNCE tool.';
  } else {
    ribbon.textContent = 'MISSION FAILED';
    emoji.textContent = '✕';
    msg.textContent = 'Targets survived. Try ANVIL for heavier crush or check Hint.';
  }

  modalFail.classList.remove('hidden');
  updateHud();
}

// ==================== PARTICLES, DECALS & CONFETTI ====================
function stampDecal(x, y, color, rimColor = null, seedColor = null, isScorch = false) {
  // Check both static platforms and angled ramps for crisp surface-aligned decals
  for (const p of physics.entities.platforms) {
    if (p.broken) continue;
    const angle = p.angle || 0;
    const dx = x - p.x;
    const dy = y - p.y;
    const cos = Math.cos(-angle);
    const sin = Math.sin(-angle);
    const lx = dx * cos - dy * sin;
    const ly = dx * sin + dy * cos;
    if (Math.abs(lx) < p.w / 2 + 12 && ly < p.h && ly > -82) {
      decals.push({
        x: p.x + lx * Math.cos(angle) - (-p.h / 2 + 3) * Math.sin(angle),
        y: p.y + lx * Math.sin(angle) + (-p.h / 2 + 3) * Math.cos(angle),
        angle,
        rx: (isScorch ? 24 : 15) + Math.random() * 14,
        ry: (isScorch ? 8 : 5) + Math.random() * 4,
        color,
        rimColor: rimColor || color,
        seedColor,
        isScorch,
        platform: p,
        drips: isScorch ? [] : Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => ({
          x: (Math.random() - 0.5) * 24,
          w: 2.6 + Math.random() * 2.4,
          len: 0,
          max: Math.min(p.h + 7, 14 + Math.random() * 18),
          speed: 10 + Math.random() * 14,
          delay: Math.random() * 0.35,
        })),
      });
      if (decals.length > 28) decals.shift();
      return;
    }
  }
}

/** Juice runs down the platform's front edge, then falls off in drops. */
function updateDrips(dt) {
  for (const d of decals) {
    for (const drip of d.drips) {
      if (drip.delay > 0) {
        drip.delay -= dt;
        continue;
      }
      if (drip.len >= drip.max) continue;
      drip.len = Math.min(drip.max, drip.len + drip.speed * dt);
      const p = d.platform;
      if (drip.len >= drip.max && drip.max > p.h && !p.broken) {
        const cos = Math.cos(d.angle);
        const sin = Math.sin(d.angle);
        drips.push({
          x: d.x + drip.x * cos,
          y: d.y + drip.x * sin + drip.len,
          vy: 0,
          r: drip.w,
          color: d.color,
        });
      }
    }
  }
  for (const d of drips) {
    d.vy += 700 * dt;
    d.y += d.vy * dt;
  }
  drips = drips.filter((d) => d.y < STAGE_H + 20);
}

/** Drawn over the platform, straight down whatever its tilt. */
function drawDecalDrips() {
  for (const d of decals) {
    if (d.platform.broken) continue;
    const cos = Math.cos(d.angle);
    const sin = Math.sin(d.angle);
    ctx.fillStyle = d.color;
    for (const drip of d.drips) {
      if (drip.len < 1 || Math.abs(drip.x) > d.rx) continue;
      const x = d.x + drip.x * cos;
      const y = d.y + drip.x * sin + getPlatformDip(d.platform);
      drawRoundedRect(x - drip.w / 2, y - 2, drip.w, drip.len + 2, drip.w / 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y + drip.len, drip.w * 0.75, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function spawnShockwave(x, y, maxR = 60, color = '#FFFFFF') {
  shockwaves.push({
    x,
    y,
    r: 10,
    maxR,
    color,
    life: 0.28,
    maxLife: 0.28,
  });
}

function spawnVeggieChunks(x, y, type, normal = { x: 0, y: -1 }) {
  const pushChunk = (kind, i, total, extra = {}) => {
    const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.65;
    const speed = (extra.minSpd ?? 120) + Math.random() * (extra.varSpd ?? 150);
    const size = (extra.size ?? 12) + Math.random() * 4;
    veggieChunks.push({
      kind,
      size,
      piece: physics.spawnDebris({
        x: x + Math.cos(angle) * 6,
        y: y + Math.sin(angle) * 6,
        vx: Math.cos(angle) * speed + (normal.x || 0) * 65,
        vy: Math.sin(angle) * speed - (extra.lift ?? 155) + (normal.y || 0) * 45,
        w: size * 1.5,
        h: size * 1.1,
        round: kind === 'chili_slice' || kind === 'onion_ring',
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        life: 3.6 + Math.random() * 1.6,
      }),
    });
  };

  if (type === 'peel') {
    for (let i = 0; i < 3; i++) pushChunk('onion_ring', i, 3, { size: 13, minSpd: 80, varSpd: 90 });
  } else if (type === 'pumpkin') {
    for (let i = 0; i < 9; i++) pushChunk('pumpkin_wedge', i, 9, { size: 17, minSpd: 150, varSpd: 170 });
    pushChunk('crown', 0, 1, { size: 15, lift: 300, minSpd: 30, varSpd: 40 });
  } else if (type === 'tomato') {
    for (let i = 0; i < 4; i++) pushChunk('tomato_wedge', i, 4, { size: 13 });
    pushChunk('stem', 0, 1, { size: 11, lift: 210, minSpd: 75, varSpd: 90 });
  } else if (type === 'onion') {
    for (let i = 0; i < 4; i++) pushChunk('onion_ring', i, 4, { size: 12 });
    pushChunk('stem', 0, 1, { size: 10, lift: 205, minSpd: 70, varSpd: 90 });
  } else if (type === 'chili') {
    for (let i = 0; i < 4; i++) pushChunk('chili_slice', i, 4, { size: 10 });
    pushChunk('stem', 0, 1, { size: 10, lift: 215, minSpd: 85, varSpd: 100 });
  } else if (type === 'bomb') {
    for (let i = 0; i < 6; i++) pushChunk('bomb_shard', i, 6, { size: 11, minSpd: 170, varSpd: 210, lift: 185 });
  } else if (type === 'egg') {
    for (let i = 0; i < 4; i++) pushChunk('eggshell', i, 4, { size: 11, minSpd: 110, varSpd: 135, lift: 170 });
  }
}

function drawVeggieChunk(vc) {
  const { body, life } = vc.piece;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, life / 0.7));
  ctx.translate(body.position.x, body.position.y);
  ctx.rotate(body.angle);
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = OUTLINE;

  const s = vc.size;
  if (vc.kind === 'glass_shard') {
    ctx.fillStyle = 'rgba(190, 236, 250, 0.8)';
    ctx.strokeStyle = '#3B7C97';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-s * 0.6, s * 0.4);
    ctx.lineTo(-s * 0.1, -s * 0.55);
    ctx.lineTo(s * 0.65, s * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (vc.kind === 'crown') {
    ctx.fillStyle = '#FFD84A';
    ctx.beginPath();
    ctx.moveTo(-s, s * 0.5);
    for (const [px, py] of [[-1.15, -0.6], [-0.5, -0.1], [0, -0.85], [0.5, -0.1], [1.15, -0.6], [1, 0.5]]) ctx.lineTo(px * s, py * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (vc.kind === 'tomato_wedge' || vc.kind === 'pumpkin_wedge') {
    const isPumpkin = vc.kind === 'pumpkin_wedge';
    ctx.beginPath();
    ctx.arc(0, 0, s, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = isPumpkin ? '#EC6F0C' : '#E63232';
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, s * 0.72, 0.12, Math.PI - 0.12);
    ctx.closePath();
    ctx.fillStyle = isPumpkin ? '#FFC46B' : '#FF6B6B';
    ctx.fill();

    ctx.fillStyle = '#FFF0B3';
    for (const dx of [-s * 0.3, 0, s * 0.3]) {
      ctx.beginPath();
      ctx.ellipse(dx, s * 0.32, 1.8, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (vc.kind === 'onion_ring') {
    ctx.beginPath();
    ctx.arc(0, 0, s, 0, Math.PI * 1.18);
    ctx.arc(0, 0, s * 0.56, Math.PI * 1.18, 0, true);
    ctx.closePath();
    ctx.fillStyle = '#D98AE8';
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, s * 0.78, 0.15, Math.PI * 1.05);
    ctx.strokeStyle = '#FFF0FF';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (vc.kind === 'chili_slice') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.78, 0, Math.PI * 2);
    ctx.fillStyle = '#FF4D2A';
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, s * 0.44, 0, Math.PI * 2);
    ctx.fillStyle = '#FF9C6B';
    ctx.fill();

    ctx.fillStyle = '#FFE066';
    for (let i = 0; i < 3; i++) {
      const a = (Math.PI * 2 * i) / 3;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * s * 0.23, Math.sin(a) * s * 0.23, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (vc.kind === 'stem') {
    ctx.fillStyle = '#2ECC71';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.65);
    ctx.lineTo(s * 0.72, s * 0.2);
    ctx.lineTo(s * 0.22, s * 0.15);
    ctx.lineTo(0, s * 0.55);
    ctx.lineTo(-s * 0.22, s * 0.15);
    ctx.lineTo(-s * 0.72, s * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (vc.kind === 'bomb_shard') {
    ctx.fillStyle = '#323640';
    ctx.beginPath();
    ctx.moveTo(-s * 0.7, -s * 0.35);
    ctx.lineTo(s * 0.65, -s * 0.15);
    ctx.lineTo(s * 0.3, s * 0.65);
    ctx.lineTo(-s * 0.55, s * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#FF8A3D';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else if (vc.kind === 'eggshell') {
    ctx.fillStyle = '#FFF9EE';
    ctx.beginPath();
    ctx.moveTo(-s * 0.7, -s * 0.25);
    ctx.lineTo(-s * 0.2, -s * 0.65);
    ctx.lineTo(s * 0.35, -s * 0.3);
    ctx.lineTo(s * 0.7, -s * 0.55);
    ctx.lineTo(s * 0.55, s * 0.45);
    ctx.lineTo(-s * 0.45, s * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function spawnDirectionalBurst(x, y, normal, primary, secondary, seedColor, count = 18) {
  const baseAngle = Math.atan2(normal.y || -1, normal.x || 0);
  for (let i = 0; i < count; i++) {
    const spread = (Math.random() - 0.5) * (i < count * 0.65 ? 1.55 : Math.PI * 2);
    const angle = baseAngle + spread;
    const speed = 95 + Math.random() * 240;
    const r = 3.5 + Math.random() * 6.5;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 75,
      r,
      color: i % 5 === 0 ? seedColor : i % 2 === 0 ? primary : secondary,
      life: 0.45 + Math.random() * 0.45,
      maxLife: 0.9,
      gravity: 540,
      outline: true,
    });
  }
}

function spawnJuiceBurst(x, y, primary, secondary, seedColor, count = 16) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 70 + Math.random() * 230;
    const r = 3.5 + Math.random() * 6.5;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 85,
      r,
      color: i % 5 === 0 ? seedColor : i % 2 === 0 ? primary : secondary,
      life: 0.45 + Math.random() * 0.45,
      maxLife: 0.9,
      gravity: 540,
      outline: true,
    });
  }
}

function spawnExplosionBurst(x, y) {
  const colors = ['#FF4D2A', '#FF9F2E', '#FFE066', '#4A4E59', '#FFFFFF'];
  for (let i = 0; i < 34; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 90 + Math.random() * 320;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      r: 5 + Math.random() * 10,
      color: colors[i % colors.length],
      life: 0.42 + Math.random() * 0.45,
      maxLife: 0.87,
      gravity: 220,
      outline: i % 3 === 0,
    });
  }
}

function spawnPopup(x, y, text, color, scale = 1) {
  x = Math.max(58, Math.min(STAGE_W - 58, x));
  y = Math.max(110, Math.min(STAGE_H - 60, y));
  // Several hits in one instant: stack the words instead of printing them on
  // top of each other. A newer CHAIN or COMBO replaces the older one.
  for (let i = 0; i < 5; i++) {
    const clash = popups.find((p) => p.life > 0.3 && Math.abs(p.x - x) < 210 && Math.abs(p.y - y) < 26);
    if (!clash) break;
    if (clash.text.split(' ')[0] === text.split(' ')[0]) {
      popups.splice(popups.indexOf(clash), 1);
      y = clash.y;
    } else {
      y = Math.max(110, clash.y - 30);
    }
  }
  popups.push({
    x,
    y,
    text,
    color,
    scale,
    life: 0.85,
    maxLife: 0.85,
  });
}

function spawnConfettiBurst(count = 70) {
  const colors = ['#FF5E7E', '#FFD147', '#4FE688', '#4C9AFF', '#FF8A3D', '#C07AFF'];
  for (let i = 0; i < count; i++) {
    confetti.push({
      x: STAGE_W / 2 + (Math.random() - 0.5) * 180,
      y: STAGE_H * 0.28 + (Math.random() - 0.5) * 60,
      vx: (Math.random() - 0.5) * 320,
      vy: -160 - Math.random() * 260,
      w: 7 + Math.random() * 6,
      h: 5 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 12,
      color: colors[i % colors.length],
      life: 2.2 + Math.random() * 1.1,
    });
  }
}

// ==================== POINTER / FREEHAND DRAWING ====================
function getCanvasCoords(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - rect.left) / rect.width) * STAGE_W,
    y: ((evt.clientY - rect.top) / rect.height) * STAGE_H,
  };
}

function notifyBlocked(pt, reason = 'object') {
  if (pt) {
    blockedPulses.push({ x: pt.x, y: pt.y, life: 0.35, maxLife: 0.35, isNoDraw: reason === 'nodraw' });
    if (blockedPulses.length > 6) blockedPulses.shift();
  }
  const now = performance.now();
  if (now - lastBlockedToastAt > 900) {
    lastBlockedToastAt = now;
    if (reason === 'nodraw') {
      audio.noDrawBuzz();
      showToast('No-Draw Zone!', 950);
    } else {
      audio.blockedBonk();
      showToast("Can't draw on objects!", 1000);
    }
  }
}

canvas.addEventListener('pointerdown', (evt) => {
  if (screen !== 'playing') return;
  if (replay) {
    finishReplay();
    return;
  }
  if (pendingFailReason) {
    // No need to wait for the result card
    if (failDelayTimer < 0.9) startLevel(currentLevel.id);
    return;
  }
  audio.ensureContext();
  if (inkRemaining < MIN_INK_TO_DRAW) {
    showToast('Out of ink! Grab +35% Ink.', 1100);
    return;
  }

  const pt = getCanvasCoords(evt);
  if (pt.y < 95) return; // Ignore top HUD area

  const blockReason = physics.getBlockReason(pt.x, pt.y);
  if (blockReason) {
    notifyBlocked(pt, blockReason);
    return;
  }

  isDrawing = true;
  activePointerId = evt.pointerId;
  try {
    canvas.setPointerCapture(evt.pointerId);
  } catch {
    // synthetic or unsupported pointer capture
  }
  drawPoints = [pt];
  inkBeforeStroke = inkRemaining;
  showHint = false;
  hasDrawnThisAttempt = true;
  settleCountdown = 0;
  stillTimer = 0;
  audio.strokeStart(activeMaterial);
  audio.startScribble(activeMaterial);
});

canvas.addEventListener('pointermove', (evt) => {
  if (!isDrawing || evt.pointerId !== activePointerId || screen !== 'playing') return;
  const pt = getCanvasCoords(evt);
  const clamped = {
    x: Math.max(14, Math.min(STAGE_W - 14, pt.x)),
    y: Math.max(96, Math.min(STAGE_H - 22, pt.y)),
  };

  const prev = drawPoints[drawPoints.length - 1];
  if (!prev) return;
  const dist = Math.hypot(clamped.x - prev.x, clamped.y - prev.y);
  if (dist < 4.5) return;

  if (inkRemaining <= 0.5) {
    finishStroke();
    return;
  }

  const blockReason = physics.getBlockReason(clamped.x, clamped.y);
  if (blockReason) {
    notifyBlocked(clamped, blockReason);
    return;
  }

  const mat = getStrokeMaterial(activeMaterial);
  const cost = Math.min(dist * mat.inkMult, inkRemaining);
  const ratio = cost / Math.max(0.001, dist * mat.inkMult);
  const finalPt = {
    x: prev.x + (clamped.x - prev.x) * ratio,
    y: prev.y + (clamped.y - prev.y) * ratio,
  };

  drawPoints.push(finalPt);
  const prevInkRatio = inkRemaining / inkMax;
  inkRemaining = Math.max(0, inkRemaining - cost);
  if (!inkLowWarned && prevInkRatio >= 0.25 && inkRemaining / inkMax < 0.25) {
    inkLowWarned = true;
    audio.inkLowTick();
  }
  // Funny veggie panic reactions when ink line passes above/near them!
  for (const v of physics.entities.veggies) {
    if (v.smashed || !v.body) continue;
    const vx = v.body.position.x;
    const vy = v.body.position.y;
    const nearX = Math.abs(finalPt.x - vx) < 88;
    const aboveOrNear = finalPt.y < vy + 24 && vy - finalPt.y < 360;
    if (nearX && aboveOrNear) {
      v.panicHop = 1;
      audio.veggieHopTick();
      spawnSpeechBubble(v);
    }
  }
  audio.updateScribble(dist, activeMaterial);
  updateHud();
});

function finishStroke() {
  if (!isDrawing) return;
  isDrawing = false;
  audio.stopScribble();

  if (activePointerId !== null) {
    try {
      canvas.releasePointerCapture(activePointerId);
    } catch {
      // ignore
    }
    activePointerId = null;
  }

  if (drawPoints.length >= 1) {
    const skinId = storage.getEquippedSkin();
    const cost = Math.max(0, inkBeforeStroke - inkRemaining);
    const created = physics.createStrokeBody(drawPoints, skinId, cost, activeMaterial);
    if (created) {
      runLog.events.push({ step: physics.getStepCount(), points: drawPoints, material: activeMaterial, skinId });
      strokeCountThisRun += 1;
      if (created.shape === 'circle') {
        audio.circleSnap();
        const bx = created.body.position.x;
        const by = created.body.position.y;
        const snapColor = activeMaterial === 'anvil' ? '#F5A623' : activeMaterial === 'bounce' ? '#00E5B4' : '#38BDF8';
        spawnShockwave(bx, by, created.radius + 28, snapColor);
        spawnPopup(bx, by - created.radius - 10, 'SPHERE!', snapColor, 0.72);
      } else {
        audio.dropWhoosh(activeMaterial === 'anvil' ? cost * 1.4 : cost);
      }
      if (activeMaterial === 'anvil') {
        const done = storage.recordBountyEvent('anvil', 1);
        done.forEach((b) => showToast(`BOUNTY DONE: ${b.label} (+${b.rewardCoins}◆)`, 2200));
      }
    }
  }
  drawPoints = [];
  stillTimer = 0;

  if (inkRemaining < MIN_INK_TO_DRAW && getRemainingVeggieCount() > 0 && winDelayTimer === 0) {
    settleCountdown = SETTLE_DURATION;
  }
  updateHud();
}

canvas.addEventListener('pointerup', (evt) => {
  if (evt.pointerId === activePointerId) finishStroke();
});
canvas.addEventListener('pointercancel', (evt) => {
  if (evt.pointerId === activePointerId) finishStroke();
});

// ==================== DRAWING / RENDERER ====================
function drawRoundedRect(x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

let wallCanvas = null;
let wallKey = '';

/** Paints the static wall once per world and canvas size, then reuses it. */
function getWall() {
  const key = `${currentWorld.id}:${canvas.width}`;
  if (wallKey === key) return wallCanvas;
  wallKey = key;
  wallCanvas = document.createElement('canvas');
  wallCanvas.width = canvas.width;
  wallCanvas.height = canvas.height;
  const c = wallCanvas.getContext('2d');
  c.scale(canvas.width / STAGE_W, canvas.height / STAGE_H);

  const base = c.createLinearGradient(0, 0, 0, STAGE_H);
  base.addColorStop(0, currentWorld.bgTop || '#FFF8EB');
  base.addColorStop(1, currentWorld.bgBottom || '#FCE8CD');
  c.fillStyle = base;
  c.fillRect(0, 0, STAGE_W, STAGE_H);

  // Staggered ceramic tiles with a gentle bevel
  const tw = 90;
  const th = 50;
  for (let row = 0; row * th < STAGE_H; row++) {
    for (let col = -1; col * tw < STAGE_W; col++) {
      const x = col * tw + (row % 2 ? tw / 2 : 0) + 2;
      const y = row * th + 2;
      c.beginPath();
      c.roundRect(x, y, tw - 4, th - 4, 9);
      c.fillStyle = `rgba(255, 255, 255, ${0.14 + ((row * 7 + col * 13 + 26) % 5) * 0.035})`;
      c.fill();
    }
  }

  // Lamp light from above, falling off toward the edges
  const lamp = c.createRadialGradient(STAGE_W / 2, 260, 60, STAGE_W / 2, 360, 560);
  lamp.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
  lamp.addColorStop(0.45, 'rgba(255, 255, 255, 0.12)');
  lamp.addColorStop(1, 'rgba(70, 40, 60, 0.2)');
  c.fillStyle = lamp;
  c.fillRect(0, 0, STAGE_W, STAGE_H);
  return wallCanvas;
}

function drawBackground() {
  ctx.drawImage(getWall(), 0, 0, STAGE_W, STAGE_H);

  // World-specific ambient details
  if (currentWorld.id === 1) {
    // BBQ Grill warm bottom ember glow
    const glow = ctx.createLinearGradient(0, STAGE_H - 170, 0, STAGE_H);
    glow.addColorStop(0, 'rgba(255, 110, 48, 0)');
    glow.addColorStop(1, 'rgba(255, 110, 48, 0.25)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, STAGE_H - 170, STAGE_W, 170);
  } else if (currentWorld.id === 2) {
    // Sweet Bakery subtle pastel confetti dots
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    for (let i = 0; i < 16; i++) {
      const dx = (i * 83 + 27) % STAGE_W;
      const dy = (i * 127 + 90) % (STAGE_H - 100);
      ctx.beginPath();
      ctx.arc(dx, dy, 4 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (currentWorld.id === 3) {
    // Taco Fiesta festive bunting triangles near top
    const flagColors = ['#FF5E5E', '#FFD147', '#4FE688', '#FF9F43'];
    for (let i = 0; i < 9; i++) {
      const fx = i * 52;
      ctx.fillStyle = flagColors[i % flagColors.length];
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.moveTo(fx, 0);
      ctx.lineTo(fx + 48, 0);
      ctx.lineTo(fx + 24, 34);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (currentWorld.id === 4) {
    // Sushi Bar delicate wave ripples
    ctx.strokeStyle = 'rgba(84, 152, 178, 0.2)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const wy = 240 + i * 140;
      ctx.beginPath();
      for (let x = 0; x <= STAGE_W; x += 25) {
        const y = wy + Math.sin(x * 0.03 + i) * 7;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (currentWorld.id === 5) {
    // Chef's Rooftop soft twilight stars
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    for (let i = 0; i < 18; i++) {
      const sx = (i * 97 + 19) % STAGE_W;
      const sy = (i * 73 + 95) % 420;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5 + (i % 2) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (currentWorld.id === 6) {
    // Street Food warm lantern glow circles
    for (let i = 0; i < 5; i++) {
      const lx = 55 + i * 85;
      const ly = 135 + (i % 2) * 24;
      ctx.fillStyle = 'rgba(255, 165, 60, 0.16)';
      ctx.beginPath();
      ctx.arc(lx, ly, 26, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (currentWorld.id === 7) {
    // Candy Land playful diagonal pastel stripes
    ctx.fillStyle = 'rgba(255, 130, 185, 0.12)';
    for (let i = -2; i < 10; i++) {
      ctx.save();
      ctx.translate(i * 75, 0);
      ctx.rotate(0.28);
      ctx.fillRect(0, -40, 26, STAGE_H + 120);
      ctx.restore();
    }
  } else if (currentWorld.id === 8) {
    // Ice Cream Parlor floating sprinkles
    const sc = ['#FF7EA5', '#6FD3FF', '#FFD147', '#6FE0A0'];
    for (let i = 0; i < 20; i++) {
      const sx = (i * 67 + 23) % STAGE_W;
      const sy = (i * 109 + 110) % (STAGE_H - 120);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(i * 0.7);
      ctx.fillStyle = sc[i % sc.length];
      ctx.globalAlpha = 0.28;
      ctx.fillRect(-7, -2.5, 14, 5);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  } else if (currentWorld.id === 9) {
    // Royal Banquet soft golden diamond sparkle accents
    ctx.fillStyle = 'rgba(255, 209, 71, 0.25)';
    for (let i = 0; i < 12; i++) {
      const dx = (i * 89 + 40) % STAGE_W;
      const dy = (i * 113 + 120) % (STAGE_H - 160);
      ctx.beginPath();
      ctx.moveTo(dx, dy - 8);
      ctx.lineTo(dx + 6, dy);
      ctx.lineTo(dx, dy + 8);
      ctx.lineTo(dx - 6, dy);
      ctx.closePath();
      ctx.fill();
    }
  } else if (currentWorld.id >= 10) {
    const motif = currentWorld.id % 5;
    if (motif === 0) {
      // Soft glowing bokeh circles (Pizza / Pirate)
      ctx.fillStyle = 'rgba(255, 200, 110, 0.16)';
      for (let i = 0; i < 10; i++) {
        ctx.beginPath();
        ctx.arc((i * 77 + 35) % STAGE_W, 130 + ((i * 95) % 520), 18 + (i % 3) * 8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (motif === 1) {
      // Retro diagonal stripes (Diner / Space)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      for (let i = -2; i < 9; i++) {
        ctx.save();
        ctx.translate(i * 82, 0);
        ctx.rotate(0.22);
        ctx.fillRect(0, -40, 20, STAGE_H + 100);
        ctx.restore();
      }
    } else if (motif === 2) {
      // Gentle wave lines (Pasta / Jungle)
      ctx.strokeStyle = 'rgba(120, 170, 120, 0.16)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        const wy = 220 + i * 145;
        ctx.beginPath();
        for (let x = 0; x <= STAGE_W; x += 25) {
          const y = wy + Math.sin(x * 0.025 + i + currentWorld.id) * 8;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    } else if (motif === 3) {
      // Crisp snowflakes / sparkles (Market / Winter)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      for (let i = 0; i < 18; i++) {
        const sx = (i * 91 + 17) % STAGE_W;
        const sy = (i * 79 + 105) % 520;
        ctx.beginPath();
        ctx.arc(sx, sy, 3 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Championship diamond shimmer (Cafe / Grand Master)
      ctx.fillStyle = 'rgba(255, 215, 80, 0.22)';
      for (let i = 0; i < 14; i++) {
        const dx = (i * 83 + 28) % STAGE_W;
        const dy = (i * 101 + 115) % (STAGE_H - 160);
        ctx.beginPath();
        ctx.moveTo(dx, dy - 7);
        ctx.lineTo(dx + 5, dy);
        ctx.lineTo(dx, dy + 7);
        ctx.lineTo(dx - 5, dy);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  // Bottom tactical hazard border line (falling past = TARGET ESCAPED)
  const abyss = ctx.createLinearGradient(0, STAGE_H - 28, 0, STAGE_H);
  abyss.addColorStop(0, 'rgba(255, 59, 92, 0)');
  abyss.addColorStop(1, 'rgba(255, 59, 92, 0.22)');
  ctx.fillStyle = abyss;
  ctx.fillRect(0, STAGE_H - 28, STAGE_W, 28);
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 59, 92, 0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(0, STAGE_H - 2);
  ctx.lineTo(STAGE_W, STAGE_H - 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Subtle animated ambient motion driven by world family
  const amb = currentWorld.ambient || 'steam';
  ctx.save();
  if (amb === 'smoke' || amb === 'steam') {
    for (let i = 0; i < 6; i++) {
      const t = (globalTime * 0.22 + i * 0.17) % 1;
      const sx = ((i * 83 + 30) % STAGE_W) + Math.sin(globalTime * 0.9 + i) * 14;
      const sy = STAGE_H - t * (STAGE_H * 0.85);
      ctx.globalAlpha = (1 - t) * (amb === 'smoke' ? 0.16 : 0.12);
      ctx.fillStyle = amb === 'smoke' ? '#4B403B' : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(sx, sy, 14 + t * 18, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (amb === 'flour' || amb === 'snow') {
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 14; i++) {
      const t = (globalTime * (amb === 'snow' ? 0.14 : 0.09) + i * 0.071) % 1;
      const sx = ((i * 67 + 25) % STAGE_W) + Math.sin(globalTime * 1.1 + i * 2) * 16;
      const sy = t * STAGE_H;
      ctx.globalAlpha = (amb === 'snow' ? 0.65 : 0.35) * Math.sin(t * Math.PI);
      ctx.beginPath();
      ctx.arc(sx, sy, amb === 'snow' ? 2.5 + (i % 3) : 2 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (amb === 'lantern' || amb === 'sparkle') {
    for (let i = 0; i < 7; i++) {
      const lx = ((i * 71 + 40) % (STAGE_W - 60)) + 30;
      const ly = 140 + ((i * 97) % 440) + Math.sin(globalTime * 1.2 + i * 1.4) * 10;
      const pulse = 0.55 + Math.sin(globalTime * 2.4 + i) * 0.45;
      ctx.globalAlpha = (amb === 'lantern' ? 0.2 : 0.35) * pulse;
      ctx.fillStyle = amb === 'lantern' ? '#FFB84D' : '#FFE875';
      ctx.beginPath();
      ctx.arc(lx, ly, amb === 'lantern' ? 18 + pulse * 6 : 3 + pulse * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (amb === 'breeze' || amb === 'confetti') {
    const cc = amb === 'confetti' ? ['#FF5E7E', '#FFD147', '#4FE688', '#4C9AFF'] : ['rgba(120,200,150,0.45)'];
    for (let i = 0; i < 9; i++) {
      const t = (globalTime * 0.1 + i * 0.111) % 1;
      const sx = t * (STAGE_W + 40) - 20;
      const sy = 150 + ((i * 79) % 480) + Math.sin(globalTime * 1.8 + i) * 12;
      ctx.globalAlpha = 0.28 * Math.sin(t * Math.PI);
      ctx.fillStyle = cc[i % cc.length];
      ctx.fillRect(sx, sy, amb === 'confetti' ? 7 : 10, 3.5);
    }
  }
  ctx.restore();
}

function getPlatformDip(p) {
  return Math.max(-2, Math.min(5, p.dip || 0));
}

function drawPlatform(p) {
  ctx.save();
  ctx.translate(p.x, p.y + getPlatformDip(p));
  ctx.rotate(p.angle || 0);

  // Drop shadow
  drawRoundedRect(-p.w / 2, -p.h / 2 + 5, p.w, p.h, 8);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.fill();

  if (p.glass) {
    drawGlassPane(ctx, p, globalTime);
    ctx.restore();
    return;
  }

  // Body fill across 6 distinct warm glossy platform materials
  const mat = p.style || currentWorld.material || 'wood';
  const grad = ctx.createLinearGradient(0, -p.h / 2, 0, p.h / 2);
  if (mat === 'grill') {
    grad.addColorStop(0, '#6B7687');
    grad.addColorStop(1, '#363D4A');
  } else if (mat === 'marble') {
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(1, '#CFE0E5');
  } else if (mat === 'bamboo') {
    grad.addColorStop(0, '#D7C47A');
    grad.addColorStop(1, '#9E8B42');
  } else if (mat === 'ice') {
    grad.addColorStop(0, '#DFF6FF');
    grad.addColorStop(1, '#7FCBF0');
  } else if (mat === 'brass') {
    grad.addColorStop(0, '#FFE38A');
    grad.addColorStop(1, '#C98A1A');
  } else {
    grad.addColorStop(0, '#E3A45F');
    grad.addColorStop(1, '#B57232');
  }
  drawRoundedRect(-p.w / 2, -p.h / 2, p.w, p.h, 8);
  ctx.fillStyle = grad;
  ctx.fill();

  // Inner surface texture
  if (mat === 'grill') {
    ctx.strokeStyle = 'rgba(20, 24, 32, 0.48)';
    ctx.lineWidth = 3;
    for (let x = -p.w / 2 + 16; x < p.w / 2 - 10; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, -p.h / 2 + 3);
      ctx.lineTo(x, p.h / 2 - 3);
      ctx.stroke();
    }
  } else if (mat === 'marble') {
    ctx.strokeStyle = 'rgba(130, 160, 175, 0.36)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-p.w * 0.35, -p.h * 0.15);
    ctx.quadraticCurveTo(0, p.h * 0.25, p.w * 0.35, -p.h * 0.1);
    ctx.stroke();
  } else if (mat === 'bamboo') {
    ctx.strokeStyle = 'rgba(92, 74, 24, 0.4)';
    ctx.lineWidth = 2.5;
    for (let x = -p.w / 2 + 34; x < p.w / 2 - 14; x += 42) {
      ctx.beginPath();
      ctx.moveTo(x, -p.h / 2 + 2);
      ctx.lineTo(x, p.h / 2 - 2);
      ctx.stroke();
    }
  } else if (mat === 'ice') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
    for (let x = -p.w / 2 + 22; x < p.w / 2 - 16; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, -p.h / 2 + 2);
      ctx.lineTo(x + 12, -p.h / 2 + 2);
      ctx.lineTo(x + 2, p.h / 2 - 2);
      ctx.lineTo(x - 10, p.h / 2 - 2);
      ctx.closePath();
      ctx.fill();
    }
  } else if (mat === 'brass') {
    ctx.fillStyle = '#9E620A';
    for (let x = -p.w / 2 + 16; x < p.w / 2 - 10; x += 48) {
      ctx.beginPath();
      ctx.arc(x, 0, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.strokeStyle = 'rgba(120, 68, 22, 0.26)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-p.w / 2 + 10, -2);
    ctx.lineTo(p.w / 2 - 10, -2);
    ctx.moveTo(-p.w / 2 + 24, 5);
    ctx.lineTo(p.w / 2 - 18, 5);
    ctx.stroke();
  }

  // Gloss top rim highlight
  drawRoundedRect(-p.w / 2 + 4, -p.h / 2 + 3, p.w - 8, 5, 3);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
  ctx.fill();

  // Thick cartoon outline
  drawRoundedRect(-p.w / 2, -p.h / 2, p.w, p.h, 8);
  ctx.lineWidth = 4;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  if (p.oil) drawOilCoat(ctx, p, globalTime);

  ctx.restore();
}

function drawMovingPlatform(mp) {
  const trayStyle = currentWorld.id === 1 ? 'grill' : currentWorld.id === 2 ? 'marble' : 'wood';
  if (mp.isLip) {
    drawPlatform({ x: mp.x, y: mp.y, w: mp.w, h: mp.h, angle: 0, style: trayStyle });
    return;
  }

  // Subtle rail line showing oscillation path (high contrast on warm cream bg)
  ctx.save();
  ctx.strokeStyle = 'rgba(30, 36, 48, 0.24)';
  ctx.lineWidth = 4.5;
  ctx.setLineDash([7, 7]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(mp.baseX - mp.rangeX, mp.baseY - mp.rangeY);
  ctx.lineTo(mp.baseX + mp.rangeX, mp.baseY + mp.rangeY);
  ctx.stroke();
  ctx.setLineDash([]);
  // Rail end dots
  ctx.fillStyle = '#FFB84D';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(mp.baseX - mp.rangeX, mp.baseY - mp.rangeY, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mp.baseX + mp.rangeX, mp.baseY + mp.rangeY, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  drawPlatform({
    x: mp.x,
    y: mp.y,
    w: mp.w,
    h: mp.h,
    angle: 0,
    style: trayStyle,
  });

  // Warm golden pulley bolt in center
  ctx.save();
  ctx.fillStyle = '#FFD147';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(mp.x, mp.y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawJelly(j) {
  ctx.save();
  ctx.translate(j.x, j.y);
  ctx.rotate(j.angle || 0);
  const wobble = Math.sin(j.bounceAnim * Math.PI * 3) * j.bounceAnim * 0.24;
  ctx.scale(1 + wobble, 1 - wobble);

  // Shadow
  drawRoundedRect(-j.w / 2, -j.h / 2 + 4, j.w, j.h, 11);
  ctx.fillStyle = 'rgba(30, 36, 48, 0.16)';
  ctx.fill();

  // Main jelly body
  drawRoundedRect(-j.w / 2, -j.h / 2, j.w, j.h, 11);
  ctx.fillStyle = j.color;
  ctx.fill();

  // Gloss shine
  drawRoundedRect(-j.w / 2 + 8, -j.h / 2 + 4, j.w - 16, 6, 4);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.fill();

  drawRoundedRect(-j.w / 2, -j.h / 2, j.w, j.h, 11);
  ctx.lineWidth = 4;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  ctx.restore();
}

function drawSeesaw(s) {
  const b = s.body;
  // Fulcrum triangle
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(s.x, s.y + 4);
  ctx.lineTo(s.x - 16, s.y + 28);
  ctx.lineTo(s.x + 16, s.y + 28);
  ctx.closePath();
  ctx.fillStyle = '#8F96A3';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  ctx.restore();

  // Plank
  ctx.save();
  ctx.translate(b.position.x, b.position.y);
  ctx.rotate(b.angle);
  drawRoundedRect(-s.w / 2, -s.h / 2, s.w, s.h, 6);
  const grad = ctx.createLinearGradient(0, -s.h / 2, 0, s.h / 2);
  grad.addColorStop(0, '#F0B66A');
  grad.addColorStop(1, '#C47D32');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 3.8;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  // Pivot brass bolt
  ctx.fillStyle = '#FFD147';
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.8;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  ctx.restore();
}

function drawCrate(c) {
  if (c.shattered || !c.body) return;
  const b = c.body;
  ctx.save();
  ctx.translate(b.position.x, b.position.y);
  ctx.rotate(b.angle);
  drawRoundedRect(-c.w / 2, -c.h / 2, c.w, c.h, 6);
  ctx.fillStyle = c.hitFlash > 0 ? '#FFF2D6' : '#D99B58';
  ctx.fill();

  // Inner inset square
  ctx.strokeStyle = '#9D6428';
  ctx.lineWidth = 3;
  ctx.strokeRect(-c.w / 2 + 7, -c.h / 2 + 7, c.w - 14, c.h - 14);
  ctx.beginPath();
  ctx.moveTo(-c.w / 2 + 7, -c.h / 2 + 7);
  ctx.lineTo(c.w / 2 - 7, c.h / 2 - 7);
  ctx.stroke();

  // Multi-stage crack splinter lines when damaged
  if (c.cracked) {
    ctx.strokeStyle = '#3B2310';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-c.w * 0.28, -c.h * 0.45);
    ctx.lineTo(-c.w * 0.05, -c.h * 0.1);
    ctx.lineTo(c.w * 0.12, c.h * 0.08);
    ctx.lineTo(c.w * 0.32, c.h * 0.42);
    ctx.moveTo(-c.w * 0.05, -c.h * 0.1);
    ctx.lineTo(-c.w * 0.34, c.h * 0.18);
    ctx.stroke();
  }

  drawRoundedRect(-c.w / 2, -c.h / 2, c.w, c.h, 6);
  ctx.lineWidth = 3.8;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  ctx.restore();
}

function drawSoupPot(pot) {
  const x = pot.x;
  const y = pot.y;
  const w = pot.w;
  const h = pot.h;
  const bounce = 1 + Math.sin(pot.splashAnim * Math.PI * 2) * pot.splashAnim * 0.08;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(bounce, 1 / bounce);

  // Rising animated steam wisps
  for (let i = 0; i < 3; i++) {
    const t = (globalTime * 0.9 + i * 0.33) % 1;
    const sx = (i - 1) * 20 + Math.sin(globalTime * 2.5 + i * 2) * 5;
    const sy = -h / 2 - 8 - t * 34;
    ctx.globalAlpha = (1 - t) * 0.55;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(sx, sy, 6 + t * 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Handles
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(-w / 2 - 2, -2, 10, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w / 2 + 2, -2, 10, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();

  // Simmering broth top
  ctx.fillStyle = '#FF9C38';
  ctx.beginPath();
  ctx.ellipse(0, -h / 2 + 12, w / 2 - 6, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  // Broth bubbles
  for (let i = 0; i < 3; i++) {
    const bt = (globalTime * 1.4 + i * 0.37) % 1;
    ctx.fillStyle = 'rgba(255, 240, 175, 0.85)';
    ctx.beginPath();
    ctx.arc((i - 1) * 20, -h / 2 + 12 - bt * 4, 3 + bt * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pot body
  drawRoundedRect(-w / 2, -h / 2 + 12, w, h - 10, 18);
  const grad = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  grad.addColorStop(0, '#4E6278');
  grad.addColorStop(0.35, '#344456');
  grad.addColorStop(1, '#24303E');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  // Rim highlight band
  drawRoundedRect(-w / 2 - 4, -h / 2 + 8, w + 8, 12, 6);
  ctx.fillStyle = '#60748B';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  // Cute "SOUP" badge
  ctx.fillStyle = '#FFF5DC';
  ctx.font = '700 13px Fredoka, Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SOUP', 0, 12);

  ctx.restore();
}

function drawContactShadow(x, y, rx, ry = 5.5, alpha = 0.28) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 1, x, y, rx);
  g.addColorStop(0, `rgba(30, 22, 16, ${alpha})`);
  g.addColorStop(0.55, `rgba(30, 22, 16, ${alpha * 0.48})`);
  g.addColorStop(1, 'rgba(30, 22, 16, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function draw3DRimBounce(rx, ry, color = 'rgba(255, 240, 200, 0.36)') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(1, 1, rx * 0.87, ry * 0.87, 0, Math.PI * 0.14, Math.PI * 0.48);
  ctx.stroke();
  ctx.restore();
}

function draw3DLimbPill(x1, y1, x2, y2, thickness, colorTop, colorBot) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ang = Math.atan2(dy, dx);
  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(ang);
  // Outer outline
  ctx.fillStyle = OUTLINE;
  drawRoundedRect(-thickness * 0.55, -thickness * 0.55, len + thickness * 1.1, thickness * 1.1, thickness * 0.55);
  ctx.fill();
  // 3D cylindrical gradient fill
  const lg = ctx.createLinearGradient(0, -thickness * 0.4, 0, thickness * 0.4);
  lg.addColorStop(0, colorTop);
  lg.addColorStop(1, colorBot);
  ctx.fillStyle = lg;
  drawRoundedRect(-thickness * 0.35, -thickness * 0.35, len + thickness * 0.7, thickness * 0.7, thickness * 0.35);
  ctx.fill();
  // Tiny specular strip
  ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
  drawRoundedRect(0, -thickness * 0.25, len * 0.75, thickness * 0.22, thickness * 0.12);
  ctx.fill();
  ctx.restore();
}

function draw3DShoe(x, y, rx, ry, colorTop, colorBot, tilt = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  const sg = ctx.createRadialGradient(-rx * 0.3, -ry * 0.35, 0.6, 0, 0, Math.max(rx, ry) * 1.1);
  sg.addColorStop(0, colorTop);
  sg.addColorStop(1, colorBot);
  ctx.fillStyle = sg;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Gloss dot on toe cap
  ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.beginPath();
  ctx.ellipse(-rx * 0.28, -ry * 0.3, rx * 0.32, ry * 0.24, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function draw3DFeet(r, colorTop, colorBot, phase, scared) {
  const speed = scared > 0.3 ? 19 : 5.5;
  const lift = scared > 0.3 ? 2.8 : 1.0;
  const shuffleL = Math.max(0, Math.sin(globalTime * speed + phase)) * lift;
  const shuffleR = Math.max(0, Math.sin(globalTime * speed + phase + Math.PI)) * lift;
  const wiggle = scared > 0.3 ? Math.sin(globalTime * 22 + phase) * 0.16 : 0;

  // Two cute little stubby 3D legs peeking out below body
  draw3DLimbPill(-r * 0.36, r * 0.72, -r * 0.4, r * 0.96 - shuffleL, 5.2, colorTop, colorBot);
  draw3DLimbPill(r * 0.36, r * 0.72, r * 0.4, r * 0.96 - shuffleR, 5.2, colorTop, colorBot);

  // Little rounded 3D feet/boots
  draw3DShoe(-r * 0.44, r * 1.02 - shuffleL, 6.2, 4.1, colorTop, colorBot, -0.14 + wiggle);
  draw3DShoe(r * 0.44, r * 1.02 - shuffleR, 6.2, 4.1, colorTop, colorBot, 0.14 - wiggle);
}

function draw3DArms(r, colorTop, colorBot, phase, scared, protectMode = false) {
  const t = globalTime * (scared > 0.3 ? 22 : 4.6) + phase;
  const tremble = scared > 0.3 ? Math.sin(t * 1.3) * 2.4 : Math.sin(t) * 1.2;

  // Arms stay nervously fidgeting by default; raise & wave wildly in panic!
  const raise = scared > 0.55
    ? -r * 0.62
    : scared > 0.25
      ? -r * 0.28
      : protectMode
        ? r * 0.08
        : -r * 0.06;

  const lx1 = -r * 0.86;
  const ly1 = r * 0.16;
  const lx2 = protectMode && scared < 0.3 ? -r * 1.08 : -r * 1.18;
  const ly2 = raise + tremble;

  const rx1 = r * 0.86;
  const ry1 = r * 0.16;
  const rx2 = protectMode && scared < 0.3 ? r * 1.08 : r * 1.18;
  const ry2 = raise - tremble;

  draw3DLimbPill(lx1, ly1, lx2, ly2, 5.0, colorTop, colorBot);
  draw3DLimbPill(rx1, ry1, rx2, ry2, 5.0, colorTop, colorBot);

  // Cute round 3D mitten hands
  draw3DShoe(lx2, ly2, 4.3, 4.3, colorTop, colorBot, 0);
  draw3DShoe(rx2, ry2, 4.3, 4.3, colorTop, colorBot, 0);
}

/** Flattens a character against the ground after a landing, keeping its feet planted. */
function applyLandingSquash(c, r) {
  const squash = Math.max(-0.16, Math.min(0.3, c.squash || 0));
  if (squash === 0) return;
  ctx.translate(0, r * squash);
  ctx.scale(1 + squash * 0.8, 1 - squash);
}

function drawVeggie(v) {
  if (v.smashed || !v.body) return;
  const b = v.body;
  const r = v.radius;
  const panicLevel = Math.max(v.scared || 0, isDrawing ? 0.34 : 0);

  // Grounded 3D contact shadow under character + little feet
  drawContactShadow(b.position.x + 1, b.position.y + r + 2, r * 1.02, 6.2, 0.32);

  ctx.save();
  ctx.translate(b.position.x, b.position.y);
  // Alive nervous shiver + panic hop when player draws right above them!
  const shiverAmt = panicLevel > 0.55 ? 2.1 : panicLevel > 0.25 ? 0.9 : 0.42;
  const hopOffset = v.gloating
    ? Math.abs(Math.sin(globalTime * 11 + v.blinkOffset)) * 9
    : v.panicHop > 0 ? Math.abs(Math.sin(globalTime * 22 + v.blinkOffset)) * 7.5 * v.panicHop : 0;
  ctx.translate(
    Math.sin(globalTime * (panicLevel > 0.4 ? 38 : 14) + v.blinkOffset) * shiverAmt,
    -hopOffset
  );
  applyLandingSquash(v, r);
  ctx.rotate(b.angle + (v.running || 0) * 0.16);

  // Alive breathing + nervous hop squash & stretch!
  const breath = Math.sin(globalTime * (panicLevel > 0.3 ? 9 : 4.2) + v.blinkOffset) * (panicLevel > 0.3 ? 0.048 : 0.032);
  const crush = v.crushRatio || 0;
  let sx = 1 + crush * 0.28 - breath;
  let sy = 1 - crush * 0.24 + breath;
  if (v.wobble > 0) {
    const s = Math.sin(globalTime * 50) * v.wobble * 0.1;
    sx += s;
    sy -= s;
  }
  ctx.scale(sx, sy);

  const limbPalette = getVeggieLook(v.type).limbs;

  // Cute 3D stubby feet & nervously fidgeting arms drawn behind body!
  draw3DFeet(r, limbPalette[0], limbPalette[1], v.blinkOffset, panicLevel);
  draw3DArms(r, limbPalette[0], limbPalette[1], v.blinkOffset, panicLevel, false);

  drawVeggieBody(ctx, v.type, r, v.trait === 'peel' && v.hp < v.maxHp);
  if (v.type === 'pumpkin') drawPumpkinCracks(r, v.maxHp - v.hp);
  ctx.save();
  if (v.type === 'pumpkin') ctx.scale(1.45, 1.45);
  drawFace(ctx, {
    type: v.type,
    scared: v.scared || 0,
    blinkOffset: v.blinkOffset,
    lookX: v.threatX,
    lookY: v.threatY,
    time: globalTime,
    watching: isDrawing,
    happy: v.gloating,
  });
  ctx.restore();

  // Bruise / graze highlight ring
  if ((v.bruise || 0) > 0.25) {
    ctx.fillStyle = `rgba(70, 20, 35, ${Math.min(0.28, v.bruise * 0.28)})`;
    ctx.beginPath();
    ctx.ellipse(4, -5, r * 0.35, r * 0.22, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  if ((v.hitFlash || 0) > 0) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.beginPath();
    ctx.arc(0, 1, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  if (v.type === 'pumpkin') drawHitPips(b.position.x, b.position.y - r - 32, v.hp, v.maxHp);
}

function drawPumpkinCracks(r, damage) {
  if (damage <= 0) return;
  ctx.strokeStyle = '#6B2E05';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-r * 0.75, -r * 0.45);
  ctx.lineTo(-r * 0.55, -r * 0.2);
  ctx.lineTo(-r * 0.72, r * 0.05);
  ctx.lineTo(-r * 0.5, r * 0.35);
  if (damage > 1) {
    ctx.moveTo(r * 0.45, -r * 0.7);
    ctx.lineTo(r * 0.62, -r * 0.35);
    ctx.lineTo(r * 0.5, -r * 0.1);
    ctx.lineTo(r * 0.78, r * 0.2);
    ctx.lineTo(r * 0.55, r * 0.6);
  }
  ctx.stroke();
}

function drawHitPips(x, y, hp, maxHp) {
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = OUTLINE;
  for (let i = 0; i < maxHp; i++) {
    ctx.fillStyle = i < hp ? '#FF4D5E' : '#E6DDD0';
    ctx.beginPath();
    ctx.arc(x + (i - (maxHp - 1) / 2) * 17, y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawEgg(e) {
  if (e.cracked || !e.body) return;
  const b = e.body;
  const panicLevel = Math.max(e.scared || 0, isDrawing ? 0.28 : 0);

  // Grounded 3D contact shadow under egg + feet
  drawContactShadow(b.position.x + 1, b.position.y + e.radius * 1.15, e.radius * 0.96, 5.8, 0.3);

  ctx.save();
  ctx.translate(b.position.x, b.position.y);
  const happy = e.dancing || globalTime < (e.happyUntil || 0);
  if (e.dancing) ctx.translate(0, -Math.abs(Math.sin(globalTime * 9)) * 13);
  applyLandingSquash(e, e.radius);
  ctx.rotate(e.dancing ? Math.sin(globalTime * 9) * 0.3 : b.angle);

  // Subtle nervous breathing
  const breath = Math.sin(globalTime * 4.4 + e.blinkOffset) * 0.028;
  ctx.scale(1 - breath, 1 + breath);

  // Cute shy little 3D feet & arms for the Golden Egg
  draw3DFeet(e.radius * 0.95, '#FFB84D', '#B46500', e.blinkOffset, panicLevel);
  draw3DArms(e.radius * 0.92, '#FFE082', '#C48400', e.blinkOffset, e.dancing ? 1 : panicLevel, true);

  // Soft golden aura halo
  const ag = ctx.createRadialGradient(0, 0, e.radius * 0.6, 0, 0, e.radius + 9);
  ag.addColorStop(0, 'rgba(255, 214, 70, 0.36)');
  ag.addColorStop(1, 'rgba(255, 214, 70, 0)');
  ctx.fillStyle = ag;
  ctx.beginPath();
  ctx.arc(0, 0, e.radius + 9, 0, Math.PI * 2);
  ctx.fill();

  // Polished 3D porcelain-gold egg oval
  const grad = ctx.createRadialGradient(-e.radius * 0.36, -e.radius * 0.44, 2, 2, 3, e.radius * 1.25);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.18, '#FFF4B0');
  grad.addColorStop(0.52, '#FFD03A');
  grad.addColorStop(0.84, '#CC8800');
  grad.addColorStop(1, '#8C5800');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, e.radius * 0.92, e.radius * 1.12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm rim bounce on lower-right
  draw3DRimBounce(e.radius * 0.9, e.radius * 1.08, 'rgba(255, 250, 215, 0.55)');

  // Vertical curved glossy window reflection + pin highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
  ctx.beginPath();
  ctx.ellipse(-e.radius * 0.33, -e.radius * 0.36, 4.4, 8.6, -0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-e.radius * 0.4, -e.radius * 0.58, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Refined outline
  ctx.lineWidth = 3.0;
  ctx.strokeStyle = OUTLINE;
  ctx.beginPath();
  ctx.ellipse(0, 0, e.radius * 0.92, e.radius * 1.12, 0, 0, Math.PI * 2);
  ctx.stroke();

  drawFace(ctx, {
    type: 'egg',
    happy,
    scared: e.scared || 0,
    blinkOffset: e.blinkOffset,
    lookX: e.threatX,
    lookY: e.threatY,
    time: globalTime,
    watching: isDrawing,
  });

  // Subtle 3D hairline crack warning after grazing hit
  if (e.hairlineCracked) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 3.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3.2, -e.radius * 0.92);
    ctx.lineTo(1.8, -e.radius * 0.52);
    ctx.lineTo(-4.2, -e.radius * 0.24);
    ctx.lineTo(2.8, -e.radius * 0.04);
    ctx.stroke();

    ctx.strokeStyle = '#3B2C0A';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-4, -e.radius * 0.92);
    ctx.lineTo(1, -e.radius * 0.52);
    ctx.lineTo(-5, -e.radius * 0.24);
    ctx.lineTo(2, -e.radius * 0.04);
    ctx.stroke();
  }

  ctx.restore();
}

function drawBomb(bMeta) {
  if (bMeta.exploded || !bMeta.body) return;
  const b = bMeta.body;

  // Expanding pre-blast warning ring showing real blast radius during 0.12s fuse!
  if (bMeta.armed) {
    const progress = 1 - Math.max(0, bMeta.fuseTimer / (bMeta.fuseDuration || 0.12));
    const warnR = bMeta.radius + (bMeta.blastRadius - bMeta.radius) * progress;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 70, 40, ${0.4 + 0.55 * progress})`;
    ctx.fillStyle = `rgba(255, 110, 40, ${0.08 + 0.18 * progress})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(b.position.x, b.position.y, warnR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Grounded 3D contact shadow
  drawContactShadow(b.position.x + 1, b.position.y + bMeta.radius - 1, bMeta.radius * 0.92, 6, 0.34);

  ctx.save();
  ctx.translate(b.position.x, b.position.y);
  ctx.rotate(b.angle);

  const pulse = bMeta.armed
    ? 1.12 + Math.sin(globalTime * 65) * 0.1
    : 1 + Math.sin(globalTime * 8 + bMeta.pulseOffset) * 0.04;
  ctx.scale(pulse, pulse);

  // Braided golden fuse cord
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -bMeta.radius + 1);
  ctx.quadraticCurveTo(8, -bMeta.radius - 11, 14, -bMeta.radius - 6);
  ctx.stroke();
  ctx.strokeStyle = '#E0B26D';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Bright layered 3D spark flare
  const sparkR = 4.2 + Math.sin(globalTime * 22) * 1.8;
  const spg = ctx.createRadialGradient(14, -bMeta.radius - 6, 0.5, 14, -bMeta.radius - 6, sparkR * 2);
  spg.addColorStop(0, '#FFFFFF');
  spg.addColorStop(0.35, '#FFE066');
  spg.addColorStop(0.75, 'rgba(255, 110, 40, 0.7)');
  spg.addColorStop(1, 'rgba(255, 80, 30, 0)');
  ctx.fillStyle = spg;
  ctx.beginPath();
  ctx.arc(14, -bMeta.radius - 6, sparkR * 2, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted 3D metallic collar cap
  ctx.fillStyle = '#4B5563';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  drawRoundedRect(-7, -bMeta.radius - 2, 14, 7, 3);
  ctx.fill();
  ctx.stroke();

  // Heavy satin cast-iron 3D sphere
  const grad = ctx.createRadialGradient(-bMeta.radius * 0.36, -bMeta.radius * 0.38, 2, 2, 2, bMeta.radius * 1.15);
  grad.addColorStop(0, '#94A3B8');
  grad.addColorStop(0.24, '#525C6E');
  grad.addColorStop(0.62, '#242A36');
  grad.addColorStop(1, '#10141B');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, bMeta.radius, 0, Math.PI * 2);
  ctx.fill();

  // Subtle rim reflection on lower-right metal
  draw3DRimBounce(bMeta.radius, bMeta.radius, 'rgba(255, 175, 130, 0.32)');

  // Specular metallic glint
  ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.beginPath();
  ctx.ellipse(-bMeta.radius * 0.36, -bMeta.radius * 0.34, 6.2, 3.4, -0.58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.arc(-bMeta.radius * 0.44, -bMeta.radius * 0.42, 2.0, 0, Math.PI * 2);
  ctx.fill();

  // Refined outline
  ctx.lineWidth = 3.0;
  ctx.strokeStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(0, 0, bMeta.radius, 0, Math.PI * 2);
  ctx.stroke();

  // Danger red glowing band
  ctx.strokeStyle = '#FF5232';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.arc(0, 0, bMeta.radius - 5.5, -Math.PI * 0.18, Math.PI * 0.18);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, bMeta.radius - 5.5, Math.PI * 0.82, Math.PI * 1.18);
  ctx.stroke();

  // Spice flame icon
  ctx.font = '18px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🔥', 0, 1);

  ctx.restore();
}

function drawCoin(c) {
  if (c.collected && c.collectAnim <= 0) return;
  const bob = Math.sin(globalTime * 3.4 + c.bobOffset) * 5;
  ctx.save();
  ctx.translate(c.x, c.y + bob);
  if (c.collected) {
    ctx.globalAlpha = c.collectAnim;
    ctx.scale(1.6 - c.collectAnim * 0.6, 1.6 - c.collectAnim * 0.6);
  }
  const squeeze = 0.72 + Math.abs(Math.cos(globalTime * 2.8 + c.bobOffset)) * 0.28;
  ctx.scale(squeeze, 1);

  ctx.fillStyle = c.alreadyOwned ? '#E3D5A0' : '#FFD147';
  ctx.beginPath();
  ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  ctx.fillStyle = '#FFF5B8';
  ctx.font = '700 16px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', 0, 1);
  ctx.restore();
}

function drawNoDrawZone(z) {
  const pulse = z.pulse || 0;
  ctx.save();
  ctx.translate(z.x, z.y);
  ctx.rotate(z.angle || 0);

  // Clip diagonal hazard hatching inside zone rect
  ctx.save();
  drawRoundedRect(-z.w / 2, -z.h / 2, z.w, z.h, 12);
  ctx.fillStyle = pulse > 0.02
    ? `rgba(255, 59, 92, ${0.14 + pulse * 0.22})`
    : 'rgba(255, 59, 92, 0.08)';
  ctx.fill();
  ctx.clip();

  ctx.strokeStyle = pulse > 0.02
    ? `rgba(255, 92, 118, ${0.28 + pulse * 0.35})`
    : 'rgba(245, 101, 101, 0.17)';
  ctx.lineWidth = 7;
  const span = z.w + z.h;
  for (let i = -span; i < span; i += 22) {
    ctx.beginPath();
    ctx.moveTo(i, -z.h / 2 - 20);
    ctx.lineTo(i - z.h - 40, z.h / 2 + 20);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp dashed warning border
  drawRoundedRect(-z.w / 2, -z.h / 2, z.w, z.h, 12);
  ctx.setLineDash([9, 7]);
  ctx.lineWidth = pulse > 0.02 ? 3 : 2;
  ctx.strokeStyle = pulse > 0.02
    ? `rgba(255, 77, 106, ${0.7 + pulse * 0.3})`
    : 'rgba(255, 77, 106, 0.52)';
  ctx.stroke();
  ctx.setLineDash([]);

  // Minimal padlock icon badge in center
  ctx.save();
  const lockAlpha = 0.78 + pulse * 0.22;
  ctx.globalAlpha = lockAlpha;
  ctx.fillStyle = 'rgba(255, 245, 245, 0.92)';
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Lock shackle
  ctx.beginPath();
  ctx.arc(0, -3, 4.5, Math.PI, 0, false);
  ctx.strokeStyle = '#B91C1C';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // Lock body
  ctx.fillStyle = '#DC2626';
  drawRoundedRect(-5.5, -2.5, 11, 9, 2.2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawCircleStroke(s) {
  const b = s.body;
  const r = s.radius;
  const mat = getStrokeMaterial(s.materialId || 'steel');
  const flash = s.bounceFlash || 0;

  ctx.save();
  ctx.translate(b.position.x, b.position.y);
  ctx.rotate(b.angle);

  // Subtle ambient contact glow
  if (mat.id === 'bounce' || mat.id === 'anvil') {
    ctx.save();
    ctx.shadowColor = mat.id === 'bounce' ? 'rgba(0, 229, 180, 0.65)' : 'rgba(245, 166, 35, 0.4)';
    ctx.shadowBlur = mat.id === 'bounce' ? 14 + flash * 14 : 10;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = mat.id === 'bounce' ? 'rgba(0, 229, 180, 0.2)' : 'rgba(245, 166, 35, 0.12)';
    ctx.fill();
    ctx.restore();
  }

  // Machined metallic sphere gradient
  const grad = ctx.createRadialGradient(-r * 0.34, -r * 0.34, r * 0.12, 0, 0, r);
  if (mat.id === 'anvil') {
    grad.addColorStop(0, '#5A6475');
    grad.addColorStop(0.5, '#252B36');
    grad.addColorStop(1, '#0F131A');
  } else if (mat.id === 'bounce') {
    grad.addColorStop(0, flash > 0.1 ? '#FFFFFF' : '#B9FFF0');
    grad.addColorStop(0.5, '#00E5B4');
    grad.addColorStop(1, '#007A63');
  } else {
    grad.addColorStop(0, '#B9E2FF');
    grad.addColorStop(0.45, '#3E8CFF');
    grad.addColorStop(1, '#1A3E7A');
  }

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Outer machined rim
  ctx.lineWidth = mat.id === 'anvil' ? 3.8 : 3.2;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();

  // Accent bevel ring inside
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(6, r - 5), 0, Math.PI * 2);
  ctx.lineWidth = mat.id === 'anvil' ? 2.4 : 1.6;
  ctx.strokeStyle = mat.id === 'anvil'
    ? 'rgba(245, 166, 35, 0.85)'
    : mat.id === 'bounce'
      ? 'rgba(255, 255, 255, 0.65)'
      : 'rgba(185, 226, 255, 0.55)';
  ctx.stroke();

  // Clear rotation indicator spokes so rolling feels tactile & readable
  ctx.save();
  ctx.strokeStyle = mat.id === 'anvil'
    ? 'rgba(245, 166, 35, 0.65)'
    : mat.id === 'bounce'
      ? 'rgba(6, 33, 27, 0.45)'
      : 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = Math.max(2, r * 0.1);
  ctx.lineCap = 'round';
  const spoke = r * 0.58;
  ctx.beginPath();
  ctx.moveTo(-spoke, 0);
  ctx.lineTo(spoke, 0);
  ctx.moveTo(0, -spoke);
  ctx.lineTo(0, spoke);
  ctx.stroke();

  // Center rivet
  ctx.fillStyle = mat.id === 'anvil' ? '#F5A623' : '#FFFFFF';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(3, r * 0.16), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Crisp specular highlight (slightly offset from center)
  ctx.beginPath();
  ctx.ellipse(-r * 0.34, -r * 0.38, r * 0.24, r * 0.14, -0.65, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
  ctx.fill();
  drawStrokeStains(s);

  ctx.restore();
}

/** Marks the goal only. How to solve the level belongs to the Hint button. */
function drawAffordances() {
  if (hasDrawnThisAttempt || showHint) return;
  const aff = currentLevel.affordance;
  if (!aff) return;

  ctx.save();
  const pulse = 0.5 + 0.5 * Math.sin(globalTime * 4.2);

  // Target ping ring around active veggies so goal reads in < 1s
  for (const v of physics.entities.veggies) {
    if (v.smashed || v.escaped || !v.body) continue;
    const t = (globalTime * 0.9) % 1;
    ctx.strokeStyle = `rgba(255, 92, 92, ${(1 - t) * 0.45})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(v.body.position.x, v.body.position.y, v.radius + 6 + t * 14, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Soft green beacon around Soup Pots
  for (const pot of physics.entities.pots) {
    ctx.strokeStyle = `rgba(0, 229, 180, ${0.28 + pulse * 0.35})`;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -globalTime * 22;
    ctx.beginPath();
    ctx.ellipse(pot.x, pot.y - pot.h / 2 + 12, pot.w * 0.46, 15, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}

function drawHintGuide() {
  if (!showHint || !currentLevel.hint || currentLevel.hint.length < 2) return;
  const pts = currentLevel.hint;
  const mat = currentLevel.hintMaterial || null;
  const strokeColor = mat === 'bounce'
    ? '#00B894'
    : mat === 'anvil'
      ? '#E07B00'
      : '#2563EB';
  const strokeLight = mat === 'bounce'
    ? 'rgba(0, 229, 180, 0.22)'
    : mat === 'anvil'
      ? 'rgba(245, 166, 35, 0.24)'
      : 'rgba(56, 189, 248, 0.24)';

  // Detect closed-loop circle hint so we can render a crisp smooth ring + closure cue
  const isCircleHint =
    currentLevel.hintType === 'circle' ||
    (pts.length >= 6 && Math.hypot(pts[0].x - pts[pts.length - 1].x, pts[0].y - pts[pts.length - 1].y) < 20);

  // Build smooth render polyline (true smooth circle for circle hints)
  let pathPts = pts;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const radius = Math.max(16, (Math.max(maxX - minX, maxY - minY)) * 0.5);

  if (isCircleHint) {
    const smooth = [];
    const segs = 40;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2 - Math.PI / 2;
      smooth.push({ x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius });
    }
    pathPts = smooth;
  }

  // Compute cumulative arc length for even-speed animation
  const cumLen = [0];
  let totalLen = 0;
  for (let i = 1; i < pathPts.length; i++) {
    totalLen += Math.hypot(pathPts[i].x - pathPts[i - 1].x, pathPts[i].y - pathPts[i - 1].y);
    cumLen.push(totalLen);
  }
  if (totalLen < 1) return;

  // Animation loop: 0..0.76 draws forward smoothly, 0.76..1.0 holds finished shape
  const cycle = (globalTime * 0.46) % 1;
  const drawFrac = cycle < 0.76 ? cycle / 0.76 : 1;
  const eased = drawFrac < 1 ? (1 - Math.pow(1 - drawFrac, 1.35)) : 1;
  const targetLen = eased * totalLen;
  const pulse = 0.5 + 0.5 * Math.sin(globalTime * 5.2);

  // Sample head position + drawn prefix polyline
  const drawn = [pathPts[0]];
  let headX = pathPts[0].x;
  let headY = pathPts[0].y;
  for (let i = 1; i < pathPts.length; i++) {
    if (cumLen[i] <= targetLen) {
      drawn.push(pathPts[i]);
      headX = pathPts[i].x;
      headY = pathPts[i].y;
    } else {
      const prevL = cumLen[i - 1];
      const segL = Math.max(0.001, cumLen[i] - prevL);
      const t = (targetLen - prevL) / segL;
      headX = pathPts[i - 1].x + (pathPts[i].x - pathPts[i - 1].x) * t;
      headY = pathPts[i - 1].y + (pathPts[i].y - pathPts[i - 1].y) * t;
      drawn.push({ x: headX, y: headY });
      break;
    }
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 1. Subtle filled target area for circle hints
  if (isCircleHint) {
    ctx.fillStyle = strokeLight;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Crisp white halo + soft dashed full-shape blueprint
  ctx.beginPath();
  ctx.moveTo(pathPts[0].x, pathPts[0].y);
  for (let i = 1; i < pathPts.length; i++) ctx.lineTo(pathPts[i].x, pathPts[i].y);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 12;
  ctx.setLineDash([10, 9]);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(30, 36, 48, 0.35)';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 9]);
  ctx.stroke();
  ctx.setLineDash([]);

  // 3. Progressive animated solid stroke preview showing exact trace motion
  if (drawn.length >= 2) {
    ctx.beginPath();
    ctx.moveTo(drawn[0].x, drawn[0].y);
    for (let i = 1; i < drawn.length; i++) ctx.lineTo(drawn[i].x, drawn[i].y);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 5.5;
    ctx.stroke();
  }

  // 4. Gravity drop arrow beneath drop/circle/anvil hints so physics intent is crystal clear
  const aff = currentLevel.affordance;
  if ((aff === 'drop' || aff === 'anvil' || isCircleHint) && maxY < 560) {
    const ax = cx;
    const ay0 = maxY + 14;
    const ay1 = Math.min(maxY + 56, 610);
    if (ay1 - ay0 > 20) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 5]);
      ctx.lineDashOffset = -globalTime * 28;
      ctx.beginPath();
      ctx.moveTo(ax, ay0);
      ctx.lineTo(ax, ay1);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = strokeColor;
      ctx.beginPath();
      ctx.moveTo(ax, ay1 + 7);
      ctx.lineTo(ax - 7, ay1 - 5);
      ctx.lineTo(ax + 7, ay1 - 5);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 5. END directional arrowhead for open paths
  if (!isCircleHint && pathPts.length >= 2) {
    const e1 = pathPts[pathPts.length - 2];
    const e2 = pathPts[pathPts.length - 1];
    const ang = Math.atan2(e2.y - e1.y, e2.x - e1.x);
    ctx.save();
    ctx.translate(e2.x, e2.y);
    ctx.rotate(ang);
    ctx.fillStyle = strokeColor;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(-8, -8);
    ctx.lineTo(-5, 0);
    ctx.lineTo(-8, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 6. Pulsing START anchor dot ("start drawing here!")
  const sx = pathPts[0].x;
  const sy = pathPts[0].y;
  ctx.fillStyle = 'rgba(34, 197, 94, 0.28)';
  ctx.beginPath();
  ctx.arc(sx, sy, 12 + pulse * 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#22C55E';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(sx, sy, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 7. Animated finger/chalk tip riding along the stroke
  if (drawFrac < 1) {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(headX, headY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFD147';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(headX, headY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 8. Clear floating action badge pill (material + exact instruction)
  const labelAction = isCircleHint
    ? 'CLOSE FULL CIRCLE'
    : aff === 'funnel'
      ? 'GUIDE INTO POT'
      : aff === 'ramp'
        ? 'DRAW RAMP'
        : aff === 'shield'
          ? 'PROTECT EGG'
          : aff === 'bounce'
            ? 'DRAW BOUNCE PAD'
            : aff === 'anvil'
              ? 'DROP HEAVY WEIGHT'
              : aff === 'flank'
                ? 'DROP FROM SIDE'
                : 'DRAW & DROP';
  const matPrefix = mat === 'anvil' ? 'ANVIL • ' : mat === 'bounce' ? 'BOUNCE • ' : '';
  const badgeText = `${matPrefix}${labelAction}`;

  ctx.font = '800 12px "Fredoka", "Nunito", system-ui, sans-serif';
  const textW = ctx.measureText(badgeText).width;
  const pillW = textW + 24;
  const pillH = 26;
  let pillX = Math.max(12, Math.min(STAGE_W - pillW - 12, cx - pillW / 2));
  let pillY = minY - 40;
  if (pillY < 108) pillY = Math.min(STAGE_H - 96, maxY + (isCircleHint ? 66 : 22));

  // Rounded pill background
  const r = 13;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(pillX + r, pillY);
  ctx.lineTo(pillX + pillW - r, pillY);
  ctx.quadraticCurveTo(pillX + pillW, pillY, pillX + pillW, pillY + r);
  ctx.lineTo(pillX + pillW, pillY + pillH - r);
  ctx.quadraticCurveTo(pillX + pillW, pillY + pillH, pillX + pillW - r, pillY + pillH);
  ctx.lineTo(pillX + r, pillY + pillH);
  ctx.quadraticCurveTo(pillX, pillY + pillH, pillX, pillY + pillH - r);
  ctx.lineTo(pillX, pillY + r);
  ctx.quadraticCurveTo(pillX, pillY, pillX + r, pillY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = OUTLINE;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, pillX + pillW / 2, pillY + pillH / 2 + 0.5);

  ctx.restore();
}

function drawParticlesAndPopups() {
  for (const p of particles) {
    const a = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * (0.4 + 0.6 * a), 0, Math.PI * 2);
    ctx.fill();
    if (p.outline) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const c of confetti) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-c.w / 2, -c.h / 2, c.w, c.h);
    ctx.restore();
  }

  for (const pop of popups) {
    const t = 1 - pop.life / pop.maxLife;
    const bounce = t < 0.2 ? 0.6 + (t / 0.2) * 0.6 : 1.2 - (t - 0.2) * 0.25;
    ctx.save();
    ctx.translate(pop.x, pop.y - t * 34);
    ctx.scale(bounce * pop.scale, bounce * pop.scale);
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - 0.55) / 0.45);
    ctx.font = '700 28px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 6;
    ctx.strokeStyle = OUTLINE;
    ctx.lineJoin = 'round';
    ctx.strokeText(pop.text, 0, 0);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, 0, 0);
    ctx.restore();
  }
}

function drawSpeechBubbles() {
  for (const sb of speechBubbles) {
    const t = 1 - sb.life / sb.maxLife;
    const pop = t < 0.14 ? 0.5 + (t / 0.14) * 0.65 : t > 0.8 ? (1 - t) / 0.2 : 1;
    const bx = Math.max(40, Math.min(STAGE_W - 40, sb.x));
    const by = Math.max(115, sb.y - t * 14);
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(Math.max(0.01, pop), Math.max(0.01, pop));
    ctx.globalAlpha = Math.max(0, Math.min(1, t > 0.78 ? (1 - t) / 0.22 : 1));

    ctx.font = '800 13px Fredoka, Nunito, sans-serif';
    const textW = ctx.measureText(sb.text).width;
    const bw = Math.max(38, textW + 16);
    const bh = 23;

    // Bubble body + tail in exact Cozy Kitchen cream style
    ctx.fillStyle = '#FFFBF3';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    drawRoundedRect(-bw / 2, -bh / 2, bw, bh, 9);
    ctx.fill();
    ctx.stroke();

    // Little speech tail
    ctx.beginPath();
    ctx.moveTo(-4, bh / 2 - 1);
    ctx.lineTo(0, bh / 2 + 6);
    ctx.lineTo(5, bh / 2 - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cover seam line inside tail
    ctx.fillStyle = '#FFFBF3';
    ctx.fillRect(-3, bh / 2 - 3, 7, 3);

    // Bold expressive text
    ctx.fillStyle = '#C72628';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sb.text, 0, 0.5);
    ctx.restore();
  }
}

function render() {
  ctx.save();
  // Subtle dramatic camera zoom punch during Slow-Mo Final Hit
  if (camZoom > 1.002) {
    ctx.translate(camFocusX, camFocusY);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-camFocusX, -camFocusY);
  }
  if (shakeMag > 0.1) {
    ctx.translate((Math.random() - 0.5) * shakeMag * 1.6, (Math.random() - 0.5) * shakeMag * 1.6);
  }

  drawBackground();

  // Layered juice & scorch decals aligned onto platforms & angled ramps
  for (const d of decals) {
    if (d.platform.broken) continue;
    ctx.save();
    ctx.translate(d.x, d.y + getPlatformDip(d.platform));
    ctx.rotate(d.angle || 0);
    ctx.globalAlpha = d.isScorch ? 0.58 : 0.78;
    // Outer dark rim
    ctx.fillStyle = d.rimColor || d.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, d.rx + 2, d.ry + 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Main pulp
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, d.rx, d.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    // Tiny seeds
    if (d.seedColor && !d.isScorch) {
      ctx.fillStyle = d.seedColor;
      ctx.beginPath();
      ctx.arc(-d.rx * 0.35, -0.5, 1.8, 0, Math.PI * 2);
      ctx.arc(d.rx * 0.25, 1, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  for (const z of physics.entities.noDrawZones) drawNoDrawZone(z);
  for (const f of physics.entities.fans) drawFan(ctx, f, globalTime);
  for (const p of physics.entities.platforms) {
    if (!p.broken) drawPlatform(p);
  }
  drawDecalDrips();
  for (const b of physics.entities.blades) drawBlades(ctx, b);
  for (const mp of physics.entities.movingPlatforms) drawMovingPlatform(mp);
  for (const j of physics.entities.jellies) drawJelly(j);
  for (const s of physics.entities.seesaws) drawSeesaw(s);
  for (const pot of physics.entities.pots) drawSoupPot(pot);

  // Soup pot splash arcs & dipping chunk
  for (const sa of soupArcs) {
    const t = 1 - sa.life / sa.maxLife;
    const arcH = Math.sin(t * Math.PI) * 34;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = '#FFA43D';
    ctx.beginPath();
    ctx.ellipse(sa.x - 18 - t * 18, sa.y - arcH * 0.85, 7, 5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(sa.x + 18 + t * 18, sa.y - arcH * 0.85, 7, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    // Dipping veggie chunk
    ctx.fillStyle = sa.type === 'onion' ? '#C066D1' : sa.type === 'chili' ? '#FF5D2A' : '#F03E3E';
    ctx.beginPath();
    ctx.arc(sa.x, sa.y - arcH * 0.55 + t * 12, 8 * (1 - t * 0.4), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Rising burst steam puffs
  for (const sp of steamPuffs) {
    const a = Math.max(0, sp.life / sp.maxLife);
    ctx.save();
    ctx.globalAlpha = a * 0.65;
    ctx.fillStyle = sp.color || '#FFFFFF';
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.r * (1.2 - a * 0.35), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const c of physics.entities.coins) drawCoin(c);
  for (const cr of physics.entities.crates) drawCrate(cr);
  for (const e of physics.entities.eggs) drawEgg(e);
  for (const b of physics.entities.bombs) drawBomb(b);
  for (const v of physics.entities.veggies) drawVeggie(v);
  for (const s of splats) drawSplat(s);
  for (const w of physics.entities.weights) drawWeight(ctx, w);

  // Tumbling shattered crate planks
  for (const cp of cratePieces) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, cp.piece.life / 0.7));
    ctx.translate(cp.piece.body.position.x, cp.piece.body.position.y);
    ctx.rotate(cp.piece.body.angle);
    ctx.fillStyle = '#C98A46';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    drawRoundedRect(-cp.w / 2, -cp.h / 2, cp.w, cp.h, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Tumbling juicy veggie slices, rings, stems, shell & bomb shards
  for (const vc of veggieChunks) {
    drawVeggieChunk(vc);
  }

  // Drawn physics strokes & snapped machined rolling spheres
  for (const s of physics.entities.strokes) {
    if (s.shape === 'circle') {
      drawCircleStroke(s);
    } else {
      const mat = getStrokeMaterial(s.materialId || 'steel');
      const skin = mat.overrideSkin || getSkinById(s.skinId);
      const width = s.strokeWidth || STROKE_WIDTH;
      ctx.save();
      ctx.translate(s.body.position.x, s.body.position.y);
      ctx.rotate(s.body.angle);
      if ((s.bounceFlash || 0) > 0.05) {
        ctx.shadowColor = '#00E5B4';
        ctx.shadowBlur = 18 * s.bounceFlash;
      }
      renderStyledStroke(ctx, s.localPoints, width, skin, globalTime, false);
      ctx.shadowBlur = 0;
      drawStrokeStains(s);
      ctx.restore();
    }
  }

  // Active preview stroke with live star-stake halo & closed-circle snap ring
  if (isDrawing && drawPoints.length > 0) {
    const activeMat = getStrokeMaterial(activeMaterial);
    const previewSkin = activeMat.overrideSkin || getSkinById(storage.getEquippedSkin());
    const previewWidth = STROKE_WIDTH * activeMat.widthScale;
    const snapPreview = detectClosedCircle(drawPoints);
    const tierColor = inkRemaining >= currentLevel.star3
      ? 'rgba(0, 229, 180, 0.28)'
      : inkRemaining >= currentLevel.star2
        ? 'rgba(245, 166, 35, 0.34)'
        : 'rgba(255, 59, 92, 0.34)';

    if (snapPreview) {
      // Live magnetic snap-ring preview indicating closed loop will become a rolling sphere
      const snapColor = activeMaterial === 'anvil' ? '#F5A623' : activeMaterial === 'bounce' ? '#00E5B4' : '#38BDF8';
      ctx.save();
      ctx.beginPath();
      ctx.arc(snapPreview.cx, snapPreview.cy, snapPreview.radius, 0, Math.PI * 2);
      ctx.fillStyle = `${snapColor}22`;
      ctx.fill();
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -globalTime * 48;
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = snapColor;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    } else {
      ctx.save();
      ctx.strokeStyle = tierColor;
      ctx.lineWidth = previewWidth + 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(drawPoints[0].x, drawPoints[0].y);
      for (let i = 1; i < drawPoints.length; i++) ctx.lineTo(drawPoints[i].x, drawPoints[i].y);
      ctx.stroke();
      ctx.restore();
    }

    renderStyledStroke(
      ctx,
      drawPoints,
      previewWidth,
      previewSkin,
      globalTime,
      true
    );

    // Subtle floating star-threshold ink readout near brush tip
    const tip = drawPoints[drawPoints.length - 1];
    const starTag = snapPreview
      ? '● SPHERE'
      : inkRemaining >= currentLevel.star3 ? '★★★' : inkRemaining >= currentLevel.star2 ? '★★' : '★';
    ctx.save();
    ctx.font = '800 12px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#FFFFFF';
    const labelY = Math.max(108, tip.y - 26);
    ctx.strokeText(starTag, tip.x, labelY);
    ctx.fillStyle = snapPreview
      ? (activeMaterial === 'anvil' ? '#D97706' : activeMaterial === 'bounce' ? '#009E82' : '#2E78E8')
      : inkRemaining >= currentLevel.star3 ? '#1E9E52' : inkRemaining >= currentLevel.star2 ? '#C49000' : '#C72628';
    ctx.fillText(starTag, tip.x, labelY);
    ctx.restore();
  }

  // Impact shockwave rings
  for (const sw of shockwaves) {
    const t = 1 - sw.life / sw.maxLife;
    const r = sw.r + (sw.maxR - sw.r) * (1 - Math.pow(1 - t, 2));
    ctx.save();
    ctx.globalAlpha = (1 - t) * 0.85;
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = Math.max(1.5, 7 * (1 - t));
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Soft red X pulse right under finger when drawing on a blocked object or No-Draw Zone
  for (const bp of blockedPulses) {
    const t = 1 - bp.life / bp.maxLife;
    const size = (bp.isNoDraw ? 12 : 10) + t * 9;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = bp.isNoDraw ? '#FF3B5C' : '#F5A623';
    ctx.lineWidth = bp.isNoDraw ? 5.5 : 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bp.x - size, bp.y - size);
    ctx.lineTo(bp.x + size, bp.y + size);
    ctx.moveTo(bp.x + size, bp.y - size);
    ctx.lineTo(bp.x - size, bp.y + size);
    ctx.stroke();
    ctx.restore();
  }

  for (const d of drips) {
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.moveTo(d.x, d.y - d.r * 2.2);
    ctx.quadraticCurveTo(d.x + d.r * 1.3, d.y, d.x, d.y + d.r);
    ctx.quadraticCurveTo(d.x - d.r * 1.3, d.y, d.x, d.y - d.r * 2.2);
    ctx.fill();
  }

  drawAffordances();
  drawHintGuide();
  drawSpeechBubbles();
  drawParticlesAndPopups();

  // Crisp 2-frame white hit-flash on major smash / bomb
  if (hitFlashFrames > 0) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    ctx.restore();
    hitFlashFrames -= 1;
  }

  ctx.restore();
  if (replay) drawReplayOverlay();
}

// ==================== MAIN GAME LOOP ====================
let lastFrameTime = performance.now();

function tick(now) {
  const rawDt = Math.max(0, Math.min(0.05, (now - lastFrameTime) / 1000));
  lastFrameTime = now;
  globalTime += rawDt;

  // Effects follow the game clock, so juice slows down with the kill cam too
  let fxDt = rawDt;

  if (hitstopTimer > 0) {
    hitstopTimer = Math.max(0, hitstopTimer - rawDt);
    fxDt = 0;
  } else if (screen === 'playing') {
    // Slow-Mo Final Hit ("Dramatic Kill Cam")
    let timeScale = 1;
    if (slowMoTimer > 0) {
      slowMoTimer = Math.max(0, slowMoTimer - rawDt);
      const prog = 1 - slowMoTimer / Math.max(0.01, slowMoDuration);
      timeScale = 0.26 + 0.74 * Math.pow(prog, 1.8);
      const targetZoom = 1 + 0.13 * Math.sin(prog * Math.PI);
      camZoom += (targetZoom - camZoom) * Math.min(1, rawDt * 14);
    } else {
      camZoom += (1 - camZoom) * Math.min(1, rawDt * 8);
    }

    const simDt = rawDt * (replay ? getReplaySpeed() : timeScale);
    fxDt = simDt;
    physics.step(simDt);
    if (replay && physics.getStepCount() > runLog.winStep + REPLAY_TAIL_STEPS) finishReplay();
    attemptTimer += rawDt;
    timerDisplayTick += rawDt;
    if (timerDisplayTick >= 0.1 && hudTimerText) {
      timerDisplayTick = 0;
      hudTimerText.textContent = `${attemptTimer.toFixed(1)}s`;
    }

    // Star-Fever Chain Meter countdown
    if (chainTimer > 0) {
      chainTimer = Math.max(0, chainTimer - rawDt);
      if (hudFeverFill && chainCount >= 2) {
        hudFeverFill.style.width = `${Math.round((chainTimer / CHAIN_WINDOW) * 100)}%`;
      }
      if (chainTimer <= 0) {
        chainCount = 0;
        hudFeverPill?.classList.add('hidden');
      }
    }

    // Decay panic hop & occasionally pop nervous speech bubbles during danger
    for (const v of physics.entities.veggies) {
      if (v.smashed || !v.body) continue;
      if (v.panicHop > 0) v.panicHop = Math.max(0, v.panicHop - rawDt * 1.45);
      if (v.scared > 0.65) {
        spawnSpeechBubble(v);
      }
    }

    if (pendingFailReason) {
      failDelayTimer -= rawDt;
      if (failDelayTimer <= 0) {
        triggerFail(pendingFailReason);
        pendingFailReason = null;
      }
    } else if (winDelayTimer > 0) {
      winDelayTimer -= rawDt;
      if (winDelayTimer <= 0) {
        triggerWin();
      }
    } else if (settleCountdown > 0 && !isDrawing) {
      settleCountdown -= rawDt;
      if (!physics.hasDynamicMotion()) {
        stillTimer += rawDt;
      } else {
        stillTimer = 0;
      }
      const settledEarly = stillTimer >= 0.45 && settleCountdown < SETTLE_DURATION - 0.6;
      if (settleCountdown <= 0 || settledEarly) {
        settleCountdown = 0;
        stillTimer = 0;
        if (getRemainingVeggieCount() > 0) startGloating();
      }
      updateHud();
    }
  } else {
    // Keep pieces tumbling behind the result card
    if (screen !== 'title') physics.step(rawDt);
    camZoom += (1 - camZoom) * Math.min(1, rawDt * 8);
  }

  shakeMag *= Math.pow(0.02, rawDt);

  // Runs through hit-stop: the freeze is what makes the squash readable
  for (const s of splats) {
    s.age += rawDt;
    if (s.age >= SPLAT_SQUASH_TIME) burstSplat(s);
  }
  splats = splats.filter((s) => s.age < SPLAT_SQUASH_TIME);

  // Update particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.vy += p.gravity * fxDt;
    p.x += p.vx * fxDt;
    p.y += p.vy * fxDt;
    p.life -= fxDt;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = popups.length - 1; i >= 0; i--) {
    popups[i].life -= rawDt;
    if (popups[i].life <= 0) popups.splice(i, 1);
  }
  for (let i = speechBubbles.length - 1; i >= 0; i--) {
    const sb = speechBubbles[i];
    sb.life -= rawDt;
    if (sb.veggie && !sb.veggie.smashed && sb.veggie.body) {
      sb.x = sb.veggie.body.position.x;
      sb.y = sb.veggie.body.position.y - sb.veggie.radius - 26;
    }
    if (sb.life <= 0) speechBubbles.splice(i, 1);
  }
  for (let i = confetti.length - 1; i >= 0; i--) {
    const c = confetti[i];
    c.vy += 420 * rawDt;
    c.x += c.vx * rawDt;
    c.y += c.vy * rawDt;
    c.rot += c.vrot * rawDt;
    c.life -= rawDt;
    if (c.life <= 0) confetti.splice(i, 1);
  }
  for (let i = shockwaves.length - 1; i >= 0; i--) {
    shockwaves[i].life -= fxDt;
    if (shockwaves[i].life <= 0) shockwaves.splice(i, 1);
  }
  cratePieces = cratePieces.filter((cp) => cp.piece.life > 0);
  veggieChunks = veggieChunks.filter((vc) => vc.piece.life > 0);
  updateDrips(fxDt);
  for (let i = soupArcs.length - 1; i >= 0; i--) {
    soupArcs[i].life -= fxDt;
    if (soupArcs[i].life <= 0) soupArcs.splice(i, 1);
  }
  for (let i = steamPuffs.length - 1; i >= 0; i--) {
    const sp = steamPuffs[i];
    sp.x += sp.vx * fxDt;
    sp.y += sp.vy * fxDt;
    sp.life -= fxDt;
    if (sp.life <= 0) steamPuffs.splice(i, 1);
  }
  for (let i = blockedPulses.length - 1; i >= 0; i--) {
    blockedPulses[i].life -= rawDt;
    if (blockedPulses[i].life <= 0) blockedPulses.splice(i, 1);
  }

  physics.withInterpolatedPoses(render);
  requestAnimationFrame(tick);
}

// ==================== MODALS: LEVELS / SHOP / DAILY ====================
function openLevelsModal(worldIndex = currentWorld.id) {
  audio.uiClick();
  activeWorldTab = worldIndex;
  renderLevelGrid();
  modalLevels.classList.remove('hidden');
}

function renderWorldTabs() {
  const tabsWrap = document.getElementById('world-tabs');
  if (tabsWrap.children.length === WORLDS.length) {
    tabsWrap.querySelectorAll('.world-tab').forEach((t) => {
      const isActive = Number(t.dataset.world) === activeWorldTab;
      t.classList.toggle('active', isActive);
      if (isActive) t.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    });
    return;
  }
  tabsWrap.innerHTML = '';
  for (const w of WORLDS) {
    const btn = document.createElement('button');
    btn.className = 'world-tab' + (w.id === activeWorldTab ? ' active' : '');
    btn.dataset.world = String(w.id);
    btn.textContent = `${w.emoji} ${w.shortName}`;
    btn.addEventListener('click', () => {
      audio.tabSwitch();
      activeWorldTab = w.id;
      renderLevelGrid();
    });
    tabsWrap.appendChild(btn);
  }
}

function renderLevelGrid() {
  document.getElementById('levels-coins').textContent = String(storage.coins);
  renderWorldTabs();

  const worldLevels = LEVELS.filter((l) => l.world === activeWorldTab);
  const worldStars = worldLevels.reduce((acc, l) => acc + storage.getStars(l.id), 0);
  const clearedCount = worldLevels.filter((l) => storage.getStars(l.id) > 0).length;
  const pct = Math.round((clearedCount / Math.max(1, worldLevels.length)) * 100);
  document.getElementById('world-progress-text').textContent = `${worldStars} / ${worldLevels.length * 3} ⭐`;
  const meterFill = document.getElementById('world-meter-fill');
  const meterPct = document.getElementById('world-meter-pct');
  if (meterFill) meterFill.style.width = `${pct}%`;
  if (meterPct) meterPct.textContent = `${pct}%`;

  const grid = document.getElementById('level-grid');
  grid.innerHTML = '';
  for (const lvl of worldLevels) {
    const unlocked = storage.isLevelUnlocked(lvl.id);
    const stars = storage.getStars(lvl.id);
    const btn = document.createElement('button');
    btn.className = 'level-tile';
    if (lvl.isBoss) btn.classList.add('boss');
    if (!unlocked) btn.classList.add('locked');
    else if (lvl.id === storage.getHighestUnlocked()) btn.classList.add('current');

    if (unlocked) {
      btn.innerHTML = `
        <span>${lvl.id}</span>
        <span class="tile-stars">
          <span class="${stars >= 1 ? 'on' : ''}">★</span>
          <span class="${stars >= 2 ? 'on' : ''}">★</span>
          <span class="${stars >= 3 ? 'on' : ''}">★</span>
        </span>
      `;
      btn.addEventListener('click', () => {
        audio.uiClick();
        startLevel(lvl.id);
      });
    } else {
      btn.innerHTML = `<span>🔒</span><span class="tile-stars">${lvl.id}</span>`;
    }
    grid.appendChild(btn);
  }
}

function openShopModal() {
  audio.uiClick();
  renderShopGrid();
  modalShop.classList.remove('hidden');
}

function renderShopGrid() {
  document.getElementById('shop-coins').textContent = String(storage.coins);
  const equipped = storage.getEquippedSkin();
  const grid = document.getElementById('skin-grid');
  grid.innerHTML = '';

  for (const skin of BRUSH_SKINS) {
    const owned = storage.ownsSkin(skin.id);
    const isEquipped = equipped === skin.id;

    const card = document.createElement('div');
    card.className = 'skin-card' + (isEquipped ? ' equipped' : '');

    const btnClass = isEquipped ? 'skin-btn equipped-btn' : owned ? 'skin-btn owned' : 'skin-btn';
    const btnLabel = isEquipped ? '✓ EQUIPPED' : owned ? 'EQUIP' : `🪙 ${skin.cost}`;

    card.innerHTML = `
      <div class="skin-preview" style="background:${skin.preview}; box-shadow: 0 0 12px ${skin.glow}"></div>
      <div class="skin-meta">
        <span class="skin-name">${skin.name}</span>
        <span class="skin-tag">${skin.tag}</span>
      </div>
      <button class="${btnClass}">${btnLabel}</button>
    `;

    card.querySelector('button').addEventListener('click', () => {
      if (isEquipped) return;
      if (owned) {
        storage.equipSkin(skin.id);
        audio.coinPickup();
        showToast(`${skin.name} equipped!`);
      } else {
        const res = storage.buySkin(skin.id, skin.cost);
        if (res.ok) {
          audio.unlockSparkle();
          showToast(`Unlocked ${skin.name}!`);
        } else {
          audio.blockedBonk();
          showToast(`Need ${skin.cost - storage.coins} more coins!`);
          return;
        }
      }
      renderShopGrid();
      refreshTitleMeta();
      updateHud();
    });

    grid.appendChild(card);
  }
}

function openDailyModal() {
  audio.uiClick();
  renderDailyGrid();
  modalDaily.classList.remove('hidden');
}

function renderDailyGrid() {
  const status = storage.getDailyStatus();
  const grid = document.getElementById('daily-grid');
  grid.innerHTML = '';

  status.rewards.forEach((r) => {
    const isClaimed = !status.canClaim
      ? r.day <= ((status.streak - 1) % 7) + 1
      : r.day < status.nextDay;
    const isToday = status.canClaim && r.day === status.nextDay;

    const el = document.createElement('div');
    el.className = 'daily-day';
    if (isClaimed) el.classList.add('claimed');
    if (isToday) el.classList.add('today');
    el.innerHTML = `
      <span>Day ${r.day}</span>
      <span style="font-size:18px">🪙</span>
      <strong>+${r.coins}</strong>
    `;
    grid.appendChild(el);
  });

  const claimBtn = document.getElementById('btn-claim-daily');
  if (status.canClaim) {
    claimBtn.disabled = false;
    claimBtn.style.opacity = '1';
    claimBtn.innerHTML = '<span>CLAIM REWARD</span>';
  } else {
    claimBtn.disabled = true;
    claimBtn.style.opacity = '0.55';
    claimBtn.innerHTML = '<span>CLAIMED TODAY ✓</span>';
  }
}

// ==================== BUTTON WIRING ====================
document.getElementById('btn-play').addEventListener('click', () => {
  audio.ensureContext();
  audio.uiClick();
  startLevel(Math.min(LEVELS.length, storage.getHighestUnlocked()));
});

document.getElementById('btn-open-levels').addEventListener('click', () => openLevelsModal());
document.getElementById('btn-open-shop').addEventListener('click', () => openShopModal());
document.getElementById('btn-title-daily').addEventListener('click', () => openDailyModal());
document.getElementById('btn-title-settings').addEventListener('click', () => {
  audio.uiClick();
  refreshTitleMeta();
  modalSettings.classList.remove('hidden');
});

document.getElementById('btn-home').addEventListener('click', goHome);
document.getElementById('btn-restart').addEventListener('click', () => {
  audio.uiClick();
  startLevel(currentLevel.id);
});
btnUndo.addEventListener('click', undoStroke);

document.getElementById('btn-jump-current')?.addEventListener('click', () => {
  audio.tabTick();
  const curLvl = getLevelById(Math.min(LEVELS.length, storage.getHighestUnlocked()));
  activeWorldTab = curLvl.world;
  renderLevelGrid();
});

// Desktop keyboard shortcuts (R = Restart, H = Hint, Z = Undo, Space/Enter = Next/Retry)
window.addEventListener('keydown', (evt) => {
  const key = evt.key.toLowerCase();
  if (key === 'r' && (screen === 'playing' || screen === 'failed')) {
    audio.uiClick();
    startLevel(currentLevel.id);
  } else if (key === 'z') {
    undoStroke();
  } else if (key === 'h' && screen === 'playing') {
    document.getElementById('btn-hint')?.click();
  } else if (key === ' ' || key === 'enter') {
    if (screen === 'won') {
      evt.preventDefault();
      document.getElementById('btn-win-next')?.click();
    } else if (screen === 'failed') {
      evt.preventDefault();
      document.getElementById('btn-fail-retry')?.click();
    }
  }
});

document.getElementById('btn-mute').addEventListener('click', () => {
  audio.ensureContext();
  audio.setMuted(!audio.isMuted());
  refreshTitleMeta();
});

document.getElementById('btn-hint').addEventListener('click', async () => {
  if (screen !== 'playing') return;
  audio.uiClick();
  if (showHint) {
    showToast('Follow the dashed guide!');
    return;
  }
  const isFree = currentLevel.id <= FREE_HINT_LEVELS;
  if (isFree || (await showRewardedAd('hint')).rewarded) {
    showHint = true;
    hasDrawnThisAttempt = false;
    audio.coinPickup();
    showToast(isFree ? 'Follow the dashed guide!' : 'Hint guide unlocked!');
    updateHud();
  }
});

btnExtraInk.addEventListener('click', async () => {
  if (screen !== 'playing' || extraInkUsed) return;
  audio.uiClick();
  const res = await showRewardedAd('extra_ink');
  if (res.rewarded) {
    extraInkUsed = true;
    const bonus = Math.round(currentLevel.inkBudget * 0.35);
    inkMax += bonus;
    inkRemaining += bonus;
    if (inkRemaining / inkMax >= 0.25) inkLowWarned = false;
    settleCountdown = 0;
    audio.coinPickup();
    showToast(`+${bonus} Extra Ink!`);
    updateHud();
  }
});

document.getElementById('btn-win-next').addEventListener('click', async () => {
  audio.uiClick();
  await maybeShowInterstitialOnTransition();
  const nextId = currentLevel.id < LEVELS.length ? currentLevel.id + 1 : 1;
  startLevel(nextId);
});

document.getElementById('btn-win-replay').addEventListener('click', () => {
  audio.uiClick();
  startLevel(currentLevel.id);
});

document.getElementById('btn-win-clip').addEventListener('click', async () => {
  if (!clip) {
    startReplay();
    return;
  }
  audio.uiClick();
  try {
    await shareClip(clip, currentLevel.id);
  } catch (err) {
    // Closing the share sheet also lands here
    if (err?.name !== 'AbortError' && !/cancel/i.test(err?.message || '')) showToast('Could not share the clip');
  }
});

modalFail.addEventListener('click', (evt) => {
  if (evt.target === modalFail) startLevel(currentLevel.id);
});

document.getElementById('btn-win-levels').addEventListener('click', () => {
  modalWin.classList.add('hidden');
  openLevelsModal(currentLevel.world);
});

document.getElementById('btn-fail-retry').addEventListener('click', () => {
  audio.uiClick();
  startLevel(currentLevel.id);
});

document.getElementById('btn-fail-skip').addEventListener('click', async () => {
  audio.uiClick();
  const res = await showRewardedAd('skip_level');
  if (res.rewarded) {
    storage.unlockNextLevel(currentLevel.id, LEVELS.length);
    const nextId = currentLevel.id < LEVELS.length ? currentLevel.id + 1 : 1;
    startLevel(nextId);
    showToast(`Skipped to Level ${nextId}!`);
  }
});

document.getElementById('btn-fail-levels').addEventListener('click', () => {
  modalFail.classList.add('hidden');
  openLevelsModal(currentLevel.world);
});

document.querySelectorAll('.world-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    audio.uiClick();
    activeWorldTab = Number(tab.dataset.world);
    renderLevelGrid();
  });
});

document.querySelectorAll('[data-close]').forEach((btn) => {
  btn.addEventListener('click', () => {
    audio.uiClick();
    closePanel(document.getElementById(btn.dataset.close));
  });
});

/** Closes a panel; the map opened from a result card returns to that card. */
function closePanel(panel) {
  panel?.classList.add('hidden');
  if (screen === 'won') modalWin.classList.remove('hidden');
  else if (screen === 'failed') modalFail.classList.remove('hidden');
}

/** Android Back: one step back inside the game; only the title screen leaves it. */
function goBack() {
  const panel = [...document.querySelectorAll('.modal-backdrop:not(.hidden)')].find((m) => m !== modalWin && m !== modalFail);
  if (panel) {
    audio.uiClick();
    closePanel(panel);
  } else if (replay) {
    finishReplay({ keepClip: false }); // a clip cut short is not worth sharing
  } else if (screen !== 'title') {
    goHome();
  } else {
    App.minimizeApp();
  }
}
if (Capacitor.isNativePlatform()) App.addListener('backButton', goBack);

document.getElementById('btn-claim-daily').addEventListener('click', () => {
  const claimed = storage.claimDailyReward();
  if (!claimed) return;
  audio.unlockSparkle();
  showToast(`Claimed +${claimed.coins} Coins! (Day ${claimed.day})`);
  renderDailyGrid();
  refreshTitleMeta();
  updateHud();
});

document.getElementById('toggle-sound').addEventListener('click', () => {
  audio.ensureContext();
  audio.setMuted(!audio.isMuted());
  refreshTitleMeta();
});

document.getElementById('toggle-haptics').addEventListener('click', () => {
  audio.uiClick();
  storage.setHapticsEnabled(!storage.isHapticsEnabled());
  refreshTitleMeta();
});

// Tactical draw material dock
if (toolDock) {
  toolDock.querySelectorAll('.tool-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectMaterial(btn.dataset.material);
    });
  });
}

window.addEventListener('keydown', (evt) => {
  if (screen !== 'playing') return;
  if (evt.key === '1') selectMaterial('steel');
  else if (evt.key === '2') selectMaterial('anvil');
  else if (evt.key === '3') selectMaterial('bounce');
});

// ==================== BOOTSTRAP ====================
initializeAds().catch(() => {});
renderWorldTabs();
physics.loadLevel(currentLevel, [], currentWorld.material || 'wood');
refreshTitleMeta();
requestAnimationFrame(tick);
