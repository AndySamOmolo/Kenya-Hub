import { Platform } from "react-native";

const PROD_UNIT_RE = /^ca-app-pub-5895990873842803\/\d{10}$/;
export const USE_ADMOB_TEST_ADS =
  __DEV__ || process.env.EXPO_PUBLIC_ADMOB_USE_TEST_ADS === "true";

function sanitizeProdUnitId(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  return PROD_UNIT_RE.test(trimmed) ? trimmed : undefined;
}

export const ADMOB_INTERSTITIAL_UNIT_ID =
  "ca-app-pub-5895990873842803/2625133957";
export const ADMOB_NATIVE_UNIT_ID = "ca-app-pub-5895990873842803/9511599796";
/** Keep inactive until the app defines a clear, voluntary user reward. */
export const ADMOB_REWARDED_UNIT_ID =
  "ca-app-pub-5895990873842803/7943754290";

/** Set EXPO_PUBLIC_ADMOB_BANNER_ANDROID in .env / EAS secrets if a banner unit is registered. */
export const ADMOB_BANNER_UNIT_ID: string | undefined =
  Platform.OS === "android"
    ? sanitizeProdUnitId(process.env.EXPO_PUBLIC_ADMOB_BANNER_ANDROID)
    : sanitizeProdUnitId(process.env.EXPO_PUBLIC_ADMOB_BANNER_IOS);

export type AdUnitFormat = "interstitial" | "native" | "rewarded" | "banner";

export function resolveAdUnitId(
  format: AdUnitFormat,
  overrideUnitId?: string
): string | undefined {
  const gma = getMobileAdsModule();
  if (USE_ADMOB_TEST_ADS) {
    if (!gma) return undefined;
    switch (format) {
      case "interstitial":
        return gma.TestIds.INTERSTITIAL;
      case "native":
        return gma.TestIds.NATIVE;
      case "rewarded":
        return gma.TestIds.REWARDED;
      case "banner":
        return gma.TestIds.ADAPTIVE_BANNER;
    }
  }
  if (overrideUnitId !== undefined) {
    return sanitizeProdUnitId(overrideUnitId);
  }
  switch (format) {
    case "interstitial":
      return sanitizeProdUnitId(ADMOB_INTERSTITIAL_UNIT_ID);
    case "native":
      return sanitizeProdUnitId(ADMOB_NATIVE_UNIT_ID);
    case "rewarded":
      return sanitizeProdUnitId(ADMOB_REWARDED_UNIT_ID);
    case "banner":
      return ADMOB_BANNER_UNIT_ID;
  }
}

export interface MobileAdsState {
  sdkAvailable: boolean;
  initialized: boolean;
  canRequestAds: boolean;
  privacyOptionsRequired: boolean;
  requestNonPersonalizedAdsOnly: boolean;
}

type GmaModule = typeof import("react-native-google-mobile-ads");

let cachedModule: GmaModule | null | undefined;
let initPromise: Promise<MobileAdsState> | null = null;
let currentState: MobileAdsState = {
  sdkAvailable: false,
  initialized: false,
  canRequestAds: false,
  privacyOptionsRequired: false,
  requestNonPersonalizedAdsOnly: true,
};
const stateListeners = new Set<(state: MobileAdsState) => void>();

function updateMobileAdsState(next: MobileAdsState) {
  currentState = next;
  stateListeners.forEach((listener) => listener(next));
}

export function subscribeToMobileAdsState(
  listener: (state: MobileAdsState) => void
): () => void {
  stateListeners.add(listener);
  listener(currentState);
  return () => {
    stateListeners.delete(listener);
  };
}

export function getMobileAdsModule(): GmaModule | null {
  if (Platform.OS === "web") return null;
  if (cachedModule !== undefined) return cachedModule;
  try {
    // Dynamic require prevents crash in Expo Go / unit tests without native binary
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require("react-native-google-mobile-ads") as GmaModule;
    cachedModule = mod;
  } catch {
    cachedModule = null;
  }
  return cachedModule;
}

export function getMobileAdsState(): MobileAdsState {
  return currentState;
}

export async function initializeMobileAdsWithConsent(): Promise<MobileAdsState> {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const gma = getMobileAdsModule();
    if (!gma) {
      updateMobileAdsState({
        sdkAvailable: false,
        initialized: false,
        canRequestAds: false,
        privacyOptionsRequired: false,
        requestNonPersonalizedAdsOnly: true,
      });
      return currentState;
    }

    const { default: mobileAds, AdsConsent, AdsConsentPrivacyOptionsRequirementStatus } = gma;

    let canRequestAds = false;
    let privacyOptionsRequired = false;

    try {
      const consentInfo = await AdsConsent.requestInfoUpdate({
        tagForUnderAgeOfConsent: false,
      });
      if (consentInfo.isConsentFormAvailable) {
        const formResult = await AdsConsent.loadAndShowConsentFormIfRequired();
        canRequestAds = formResult.canRequestAds;
        privacyOptionsRequired =
          formResult.privacyOptionsRequirementStatus ===
          AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
      } else {
        canRequestAds = consentInfo.canRequestAds;
        privacyOptionsRequired =
          consentInfo.privacyOptionsRequirementStatus ===
          AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
      }
    } catch (error) {
      try {
        const cachedInfo = await AdsConsent.getConsentInfo();
        canRequestAds = Boolean(cachedInfo?.canRequestAds);
        privacyOptionsRequired =
          cachedInfo?.privacyOptionsRequirementStatus ===
          AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
      } catch {
        canRequestAds = false;
        privacyOptionsRequired = false;
      }
      if (__DEV__) {
        console.warn("Ad consent update failed; using cached UMP state.", error);
      }
    }

    let initialized = false;
    if (canRequestAds) {
      try {
        await mobileAds().setRequestConfiguration({
          maxAdContentRating: gma.MaxAdContentRating.PG,
          tagForChildDirectedTreatment: false,
          tagForUnderAgeOfConsent: false,
        });
        await mobileAds().initialize();
        initialized = true;
      } catch (error) {
        if (__DEV__) console.warn("Google Mobile Ads SDK initialization failed.", error);
        initialized = false;
      }
    }

    let requestNonPersonalizedAdsOnly = true;
    try {
      const choices = await AdsConsent.getUserChoices();
      requestNonPersonalizedAdsOnly = !choices.createAPersonalisedAdsProfile;
    } catch (error) {
      if (__DEV__) console.warn("Unable to read ad consent choices.", error);
      requestNonPersonalizedAdsOnly = true;
    }

    updateMobileAdsState({
      sdkAvailable: true,
      initialized,
      canRequestAds,
      privacyOptionsRequired,
      requestNonPersonalizedAdsOnly,
    });
    if (!initialized) {
      initPromise = null;
    }
    return currentState;
  })();

  return initPromise;
}

export async function showAdPrivacyOptionsForm(): Promise<boolean> {
  const gma = getMobileAdsModule();
  if (!gma) return false;
  try {
    const result = await gma.AdsConsent.showPrivacyOptionsForm();
    let requestNonPersonalizedAdsOnly = true;
    try {
      const choices = await gma.AdsConsent.getUserChoices();
      requestNonPersonalizedAdsOnly =
        !choices.createAPersonalisedAdsProfile;
    } catch (error) {
      if (__DEV__) console.warn("Unable to read updated ad consent choices.", error);
    }
    const state: MobileAdsState = {
      ...currentState,
      canRequestAds: result.canRequestAds,
      initialized: result.canRequestAds && currentState.initialized,
      privacyOptionsRequired:
        result.privacyOptionsRequirementStatus ===
        gma.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED,
      requestNonPersonalizedAdsOnly,
    };
    updateMobileAdsState(state);
    initPromise = null;
    if (result.canRequestAds && !state.initialized) {
      await gma.default().initialize();
      updateMobileAdsState({ ...state, initialized: true });
    }
    return true;
  } catch {
    return false;
  }
}
