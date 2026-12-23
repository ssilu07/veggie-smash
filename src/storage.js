const STORAGE_KEY = 'slice_drop_veggie_panic_v1';

export const DAILY_REWARDS = [
  { day: 1, coins: 20 },
  { day: 2, coins: 30 },
  { day: 3, coins: 40 },
  { day: 4, coins: 55 },
  { day: 5, coins: 70 },
  { day: 6, coins: 90 },
  { day: 7, coins: 150 },
];

export const RANKS = [
  { level: 1, title: 'RECRUIT', xpRequired: 0, color: '#94A3B8' },
  { level: 2, title: 'TACTICIAN', xpRequired: 200, color: '#38BDF8' },
  { level: 3, title: 'STRIKER', xpRequired: 550, color: '#00E5B4' },
  { level: 4, title: 'BLADE', xpRequired: 1050, color: '#F5A623' },
  { level: 5, title: 'APEX', xpRequired: 1750, color: '#FF6B35' },
  { level: 6, title: 'MASTER', xpRequired: 2700, color: '#FF3B5C' },
  { level: 7, title: 'LEGEND', xpRequired: 4000, color: '#C084FC' },
];

export const BOUNTY_POOL = [
  { id: 'clear_3', label: 'Clear 3 Stages', target: 3, rewardCoins: 40, rewardXp: 90, event: 'clear' },
  { id: 'one_shot_2', label: '2 One-Stroke Clears', target: 2, rewardCoins: 55, rewardXp: 120, event: 'one_shot' },
  { id: 'combo_2', label: 'Land 2× Combos (×2)', target: 2, rewardCoins: 45, rewardXp: 100, event: 'combo' },
  { id: 'anvil_3', label: 'Drop 3 Anvil Strikes', target: 3, rewardCoins: 50, rewardXp: 110, event: 'anvil' },
  { id: 'fast_2', label: '2 Speed Clears (<6s)', target: 2, rewardCoins: 60, rewardXp: 130, event: 'fast' },
];

const DEFAULT_STATE = {
  coins: 50,
  xp: 0,
  unlockedLevel: 1,
  stars: {},
  bestTimes: {},
  collectedCoins: {},
  ownedSkins: ['steel'],
  equippedSkin: 'steel',
  settings: {
    muted: false,
    haptics: true,
  },
  daily: {
    streak: 0,
    lastClaimDate: null,
  },
  bounties: {
    date: null,
    items: [],
  },
  transitionsSinceAd: 0,
};

function todayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function yesterdayKey() {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

class StorageManager {
  constructor() {
    this.state = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        settings: {
          ...DEFAULT_STATE.settings,
          ...(parsed.settings || {}),
        },
        daily: {
          ...DEFAULT_STATE.daily,
          ...(parsed.daily || {}),
        },
        bounties: {
          ...DEFAULT_STATE.bounties,
          ...(parsed.bounties || {}),
        },
        bestTimes: parsed.bestTimes && typeof parsed.bestTimes === 'object' ? parsed.bestTimes : {},
        xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
        ownedSkins: Array.isArray(parsed.ownedSkins) && parsed.ownedSkins.length
          ? Array.from(new Set(['steel', ...parsed.ownedSkins]))
          : ['steel'],
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Storage unavailable (private browsing quota)
    }
  }

  get coins() {
    return this.state.coins;
  }

  addCoins(amount) {
    this.state.coins = Math.max(0, Math.round(this.state.coins + amount));
    this.save();
    return this.state.coins;
  }

  spendCoins(amount) {
    if (this.state.coins < amount) return false;
    this.state.coins -= amount;
    this.save();
    return true;
  }

  getStars(levelId) {
    return this.state.stars[levelId] || 0;
  }

  getTotalStars() {
    return Object.values(this.state.stars).reduce((acc, v) => acc + (v || 0), 0);
  }

  isLevelUnlocked(levelId) {
    return levelId <= this.state.unlockedLevel;
  }

  getHighestUnlocked() {
    return this.state.unlockedLevel;
  }

  recordLevelWin(levelId, stars, bonusCoinIndices = [], totalLevels = 1000) {
    const prevStars = this.state.stars[levelId] || 0;
    const isFirstClear = prevStars === 0;
    const newStarsEarned = Math.max(0, stars - prevStars);

    if (stars > prevStars) {
      this.state.stars[levelId] = stars;
    }

    if (levelId >= this.state.unlockedLevel && levelId < totalLevels) {
      this.state.unlockedLevel = levelId + 1;
    }

    const prevCollected = new Set(this.state.collectedCoins[levelId] || []);
    let newBonusCoins = 0;
    for (const idx of bonusCoinIndices) {
      if (!prevCollected.has(idx)) {
        prevCollected.add(idx);
        newBonusCoins += 1;
      }
    }
    this.state.collectedCoins[levelId] = Array.from(prevCollected);

    const clearReward = isFirstClear ? 15 : 5;
    const starReward = newStarsEarned * 5;
    const bonusReward = newBonusCoins * 10;
    const totalEarned = clearReward + starReward + bonusReward;

    this.state.coins += totalEarned;
    this.save();

    return {
      isFirstClear,
      newStarsEarned,
      newBonusCoins,
      clearReward,
      starReward,
      bonusReward,
      totalEarned,
    };
  }

  unlockNextLevel(currentLevelId, totalLevels = 1000) {
    if (currentLevelId >= this.state.unlockedLevel && currentLevelId < totalLevels) {
      this.state.unlockedLevel = currentLevelId + 1;
      this.save();
    }
  }

  hasCollectedCoin(levelId, coinIndex) {
    return (this.state.collectedCoins[levelId] || []).includes(coinIndex);
  }

  ownsSkin(skinId) {
    return this.state.ownedSkins.includes(skinId);
  }

  getEquippedSkin() {
    return this.state.equippedSkin || 'steel';
  }

  buySkin(skinId, cost) {
    if (this.ownsSkin(skinId)) {
      this.state.equippedSkin = skinId;
      this.save();
      return { ok: true, alreadyOwned: true };
    }
    if (!this.spendCoins(cost)) {
      return { ok: false, reason: 'insufficient' };
    }
    this.state.ownedSkins.push(skinId);
    this.state.equippedSkin = skinId;
    this.save();
    return { ok: true, alreadyOwned: false };
  }

  equipSkin(skinId) {
    if (!this.ownsSkin(skinId)) return false;
    this.state.equippedSkin = skinId;
    this.save();
    return true;
  }

  isMuted() {
    return !!this.state.settings.muted;
  }

  setMuted(muted) {
    this.state.settings.muted = !!muted;
    this.save();
  }

  isHapticsEnabled() {
    return this.state.settings.haptics !== false;
  }

  setHapticsEnabled(enabled) {
    this.state.settings.haptics = !!enabled;
    this.save();
  }

  canClaimDailyReward() {
    return this.state.daily.lastClaimDate !== todayKey();
  }

  getDailyStatus() {
    const canClaim = this.canClaimDailyReward();
    const last = this.state.daily.lastClaimDate;
    let currentStreak = this.state.daily.streak || 0;
    if (canClaim && last && last !== yesterdayKey()) {
      currentStreak = 0;
    }
    const nextDay = (currentStreak % DAILY_REWARDS.length) + 1;
    return {
      canClaim,
      streak: currentStreak,
      nextDay,
      rewards: DAILY_REWARDS,
    };
  }

  claimDailyReward() {
    if (!this.canClaimDailyReward()) return null;
    const last = this.state.daily.lastClaimDate;
    let streak = this.state.daily.streak || 0;
    if (last === yesterdayKey()) {
      streak += 1;
    } else {
      streak = 1;
    }
    const rewardIndex = (streak - 1) % DAILY_REWARDS.length;
    const reward = DAILY_REWARDS[rewardIndex];
    this.state.daily.streak = streak;
    this.state.daily.lastClaimDate = todayKey();
    this.state.coins += reward.coins;
    this.save();
    return { day: reward.day, coins: reward.coins, streak };
  }

  incrementTransitionCount() {
    this.state.transitionsSinceAd = (this.state.transitionsSinceAd || 0) + 1;
    this.save();
    return this.state.transitionsSinceAd;
  }

  resetTransitionCount() {
    this.state.transitionsSinceAd = 0;
    this.save();
  }

  get xp() {
    return this.state.xp || 0;
  }

  getRankInfo() {
    const totalXp = this.xp;
    let current = RANKS[0];
    let next = RANKS[1] || null;
    for (let i = 0; i < RANKS.length; i++) {
      if (totalXp >= RANKS[i].xpRequired) {
        current = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    const span = next ? Math.max(1, next.xpRequired - current.xpRequired) : 1;
    const progress = next ? Math.min(1, Math.max(0, (totalXp - current.xpRequired) / span)) : 1;
    return {
      ...current,
      xp: totalXp,
      nextXp: next ? next.xpRequired : current.xpRequired,
      nextTitle: next ? next.title : 'MAX',
      progress,
    };
  }

  addXp(amount) {
    const before = this.getRankInfo();
    this.state.xp = Math.max(0, Math.round((this.state.xp || 0) + amount));
    this.save();
    const after = this.getRankInfo();
    return {
      xpAdded: Math.round(amount),
      leveledUp: after.level > before.level,
      rank: after,
    };
  }

  recordBestTime(levelId, seconds) {
    const prev = this.state.bestTimes[levelId];
    if (prev == null || seconds < prev) {
      this.state.bestTimes[levelId] = Number(seconds.toFixed(1));
      this.save();
      return { isNewBest: true, best: this.state.bestTimes[levelId] };
    }
    return { isNewBest: false, best: prev };
  }

  getBestTime(levelId) {
    return this.state.bestTimes[levelId] ?? null;
  }

  ensureDailyBounties() {
    const key = todayKey();
    if (this.state.bounties?.date === key && Array.isArray(this.state.bounties.items) && this.state.bounties.items.length === 3) {
      return this.state.bounties.items;
    }
    // Deterministic 3-bounty rotation per day
    const seed = key.split('-').reduce((acc, p) => acc + parseInt(p, 10), 0);
    const chosen = [];
    for (let i = 0; i < 3; i++) {
      const idx = (seed + i * 2) % BOUNTY_POOL.length;
      const def = BOUNTY_POOL[idx];
      chosen.push({
        id: def.id,
        label: def.label,
        target: def.target,
        progress: 0,
        rewardCoins: def.rewardCoins,
        rewardXp: def.rewardXp,
        event: def.event,
        claimed: false,
      });
    }
    this.state.bounties = { date: key, items: chosen };
    this.save();
    return chosen;
  }

  recordBountyEvent(eventName, delta = 1) {
    const items = this.ensureDailyBounties();
    const completedNow = [];
    let dirty = false;
    for (const item of items) {
      if (item.claimed || item.event !== eventName) continue;
      item.progress = Math.min(item.target, item.progress + delta);
      dirty = true;
      if (item.progress >= item.target) {
        item.claimed = true;
        this.state.coins += item.rewardCoins;
        this.state.xp = (this.state.xp || 0) + item.rewardXp;
        completedNow.push({ ...item });
      }
    }
    if (dirty) this.save();
    return completedNow;
  }
}

export const storage = new StorageManager();
