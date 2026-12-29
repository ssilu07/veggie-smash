import { storage } from './storage.js';

/**
 * Capacitor AdMob-ready monetization wrapper.
 * - Release builds (`npm run build` / !import.meta.env.DEV) use REAL production AdMob IDs.
 * - Debug / Dev builds (`npm run dev`, `npm run android:debug`) use Google's official TEST AdMob IDs.
 * - Automatically detects native AdMob plugin inside Capacitor Android/iOS,
 *   and falls back gracefully to a fast test-mode mock on the web.
 */

const IS_RELEASE = !import.meta.env.DEV && import.meta.env.MODE !== 'debug' && import.meta.env.VITE_TEST_ADS !== 'true';

const TEST_AD_IDS = {
  androidAppId: 'ca-app-pub-3940256099942544~3347511713',
  androidBannerId: 'ca-app-pub-3940256099942544/6300978111',
  androidInterstitialId: 'ca-app-pub-3940256099942544/1033173712',
  androidRewardedId: 'ca-app-pub-3940256099942544/5224354917',
};

const PROD_AD_IDS = {
  androidAppId: 'ca-app-pub-1811294933992844~1978689123',
  androidBannerId: 'ca-app-pub-1811294933992844/7777489919',
  androidInterstitialId: 'ca-app-pub-1811294933992844/8332857835',
  androidRewardedId: 'ca-app-pub-1811294933992844/9454367818',
};

const ACTIVE_IDS = IS_RELEASE ? PROD_AD_IDS : TEST_AD_IDS;

export const AD_CONFIG = {
  isRelease: IS_RELEASE,
  isTesting: !IS_RELEASE,
  interstitialEveryNTransitions: 5,
  mockRewardDurationMs: 650,
  mockInterstitialDurationMs: 500,
  androidAppId: ACTIVE_IDS.androidAppId,
  androidBannerId: ACTIVE_IDS.androidBannerId,
  androidInterstitialId: ACTIVE_IDS.androidInterstitialId,
  androidRewardedId: ACTIVE_IDS.androidRewardedId,
};

let statusHandler = null;
let bannerVisible = false;

export function setAdStatusHandler(fn) {
  statusHandler = fn;
}

function notify(msg) {
  if (typeof statusHandler === 'function') {
    statusHandler(msg);
  }
}

function getNativeAdMob() {
  const cap = typeof window !== 'undefined' ? window.Capacitor : null;
  if (cap && cap.isNativePlatform && cap.isNativePlatform() && cap.Plugins && cap.Plugins.AdMob) {
    return cap.Plugins.AdMob;
  }
  return null;
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function initializeAds() {
  const admob = getNativeAdMob();
  if (!admob) return false;
  try {
    await admob.initialize({
      requestTrackingAuthorization: false,
      initializeForTesting: AD_CONFIG.isTesting,
    });
    console.log('[AdMob] Initialized (testing=' + AD_CONFIG.isTesting + ', banner=' + AD_CONFIG.androidBannerId + ')');
    await showBannerAd();
    return true;
  } catch (err) {
    console.warn('[AdMob] initialize error:', err);
    return false;
  }
}

/**
 * Show an adaptive bottom banner ad (native Capacitor AdMob only).
 */
export async function showBannerAd() {
  const admob = getNativeAdMob();
  if (!admob || bannerVisible) return false;
  try {
    await admob.showBanner({
      adId: AD_CONFIG.androidBannerId,
      adSize: 'ADAPTIVE_BANNER',
      position: 'BOTTOM_CENTER',
      margin: 0,
      isTesting: AD_CONFIG.isTesting,
    });
    bannerVisible = true;
    console.log('[AdMob] showBanner succeeded:', AD_CONFIG.androidBannerId);
    return true;
  } catch (err) {
    console.warn('[AdMob] showBanner error:', err);
    return false;
  }
}

/**
 * Hide the bottom banner ad.
 */
export async function hideBannerAd() {
  const admob = getNativeAdMob();
  if (!admob || !bannerVisible) return false;
  try {
    await admob.hideBanner();
    bannerVisible = false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Show a rewarded video ad for hints, extra ink, or level skip.
 * Returns { rewarded: boolean, provider: 'admob' | 'mock' }
 */
export async function showRewardedAd(reason = 'reward') {
  const admob = getNativeAdMob();
  if (admob) {
    try {
      await admob.prepareRewardVideoAd({
        adId: AD_CONFIG.androidRewardedId,
        isTesting: AD_CONFIG.isTesting,
      });
      await admob.showRewardVideoAd();
      console.log('[AdMob] showRewardedAd succeeded:', AD_CONFIG.androidRewardedId);
      return { rewarded: true, provider: 'admob', reason };
    } catch (err) {
      console.warn('[AdMob] showRewardedAd error:', err);
      return { rewarded: false, provider: 'admob', reason };
    }
  }

  // Web test-mode fallback (instant smooth experience)
  notify('Opening reward bonus...');
  await wait(AD_CONFIG.mockRewardDurationMs);
  return { rewarded: true, provider: 'mock', reason };
}

/**
 * Show an interstitial ad between level transitions.
 * Returns { shown: boolean, provider: 'admob' | 'mock' | 'skipped' }
 */
export async function showInterstitialAd() {
  const admob = getNativeAdMob();
  if (admob) {
    try {
      await admob.prepareInterstitial({
        adId: AD_CONFIG.androidInterstitialId,
        isTesting: AD_CONFIG.isTesting,
      });
      await admob.showInterstitial();
      console.log('[AdMob] showInterstitial succeeded:', AD_CONFIG.androidInterstitialId);
      return { shown: true, provider: 'admob' };
    } catch (err) {
      console.warn('[AdMob] showInterstitial error:', err);
      return { shown: false, provider: 'admob' };
    }
  }

  // Web test-mode fallback
  notify('Next kitchen coming right up!');
  await wait(AD_CONFIG.mockInterstitialDurationMs);
  return { shown: true, provider: 'mock' };
}

/**
 * Trigger an interstitial automatically every N level transitions.
 */
export async function maybeShowInterstitialOnTransition() {
  const count = storage.incrementTransitionCount();
  if (count >= AD_CONFIG.interstitialEveryNTransitions) {
    storage.resetTransitionCount();
    return showInterstitialAd();
  }
  return { shown: false, provider: 'skipped' };
}
