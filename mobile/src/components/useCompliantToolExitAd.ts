import { useCallback, useEffect, useRef, useState } from "react";
import type { InterstitialAd } from "react-native-google-mobile-ads";
import {
  getMobileAdsModule,
  getMobileAdsState,
  initializeMobileAdsWithConsent,
  resolveAdUnitId,
  subscribeToMobileAdsState,
} from "../lib/mobile-ads";

const MIN_TOOL_SESSION_MS = 90_000;
const MIN_INTERVAL_BETWEEN_INTERSTITIALS_MS = 5 * 60_000;
let lastInterstitialShownAt = 0;

export function useCompliantToolExitAd(screenKey: string | null) {
  const enteredAt = useRef(Date.now());
  const interstitialRef = useRef<InterstitialAd | null>(null);
  const loadedRef = useRef(false);
  const pendingNavigationRef = useRef<(() => void) | null>(null);
  const [adsState, setAdsState] = useState(getMobileAdsState);

  useEffect(() => subscribeToMobileAdsState(setAdsState), []);

  useEffect(() => {
    enteredAt.current = Date.now();
  }, [screenKey]);

  useEffect(() => {
    loadedRef.current = false;

    if (!screenKey) return;
    let active = true;
    let unsubscribeLoaded: (() => void) | undefined;
    let unsubscribeClosed: (() => void) | undefined;
    let unsubscribeError: (() => void) | undefined;

    const continueNavigation = () => {
      const navigate = pendingNavigationRef.current;
      pendingNavigationRef.current = null;
      navigate?.();
    };

    void initializeMobileAdsWithConsent()
      .then((state) => {
        if (!active || !state.initialized || !state.canRequestAds) return;

        const gma = getMobileAdsModule();
        if (!gma) return;

        const unitId = resolveAdUnitId("interstitial");
        if (!unitId) return;

        const ad = gma.InterstitialAd.createForAdRequest(unitId, {
          requestNonPersonalizedAdsOnly: state.requestNonPersonalizedAdsOnly,
        });
        interstitialRef.current = ad;
        unsubscribeLoaded = ad.addAdEventListener(gma.AdEventType.LOADED, () => {
          loadedRef.current = true;
        });
        unsubscribeClosed = ad.addAdEventListener(gma.AdEventType.CLOSED, () => {
          continueNavigation();
        });
        unsubscribeError = ad.addAdEventListener(gma.AdEventType.ERROR, () => {
          loadedRef.current = false;
          continueNavigation();
        });
        ad.load();
      })
      .catch((error: unknown) => {
        if (__DEV__) console.warn("Interstitial ad setup failed.", error);
      });

    return () => {
      active = false;
      unsubscribeLoaded?.();
      unsubscribeClosed?.();
      unsubscribeError?.();
      interstitialRef.current?.removeAllListeners();
      interstitialRef.current = null;
      loadedRef.current = false;
    };
  }, [
    screenKey,
    adsState.canRequestAds,
    adsState.initialized,
    adsState.requestNonPersonalizedAdsOnly,
  ]);

  return useCallback(
    (navigate: () => void) => {
      if (pendingNavigationRef.current) return;

      const now = Date.now();
      const interstitial = interstitialRef.current;
      const hasWaitedForTaskBreak = now - enteredAt.current >= MIN_TOOL_SESSION_MS;
      const frequencyCapPassed =
        now - lastInterstitialShownAt >=
        MIN_INTERVAL_BETWEEN_INTERSTITIALS_MS;

      if (
        !screenKey ||
        !getMobileAdsState().canRequestAds ||
        !getMobileAdsState().initialized ||
        !hasWaitedForTaskBreak ||
        !frequencyCapPassed ||
        !loadedRef.current ||
        !interstitial?.loaded
      ) {
        navigate();
        return;
      }

      pendingNavigationRef.current = navigate;
      loadedRef.current = false;
      lastInterstitialShownAt = now;
      void interstitial.show().catch(() => {
        const continueAfterFailure = pendingNavigationRef.current;
        pendingNavigationRef.current = null;
        continueAfterFailure?.();
      });
    },
    [screenKey]
  );
}
