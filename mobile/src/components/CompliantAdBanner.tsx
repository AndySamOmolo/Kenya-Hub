import React, { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { getThemedCardStyle, useTheme } from "../theme";
import {
  getMobileAdsModule,
  getMobileAdsState,
  initializeMobileAdsWithConsent,
  resolveAdUnitId,
  subscribeToMobileAdsState,
} from "../lib/mobile-ads";

interface CompliantAdBannerProps {
  /** Production AdMob Banner Unit ID (ignored in __DEV__, where TestIds.ADAPTIVE_BANNER is forced). */
  unitId?: string;
  /** Set false on empty states, error screens, or modal overlays to suppress rendering. */
  visible?: boolean;
}

export function CompliantAdBanner({
  unitId,
  visible = true,
}: CompliantAdBannerProps) {
  const { theme, themeConfig, themeMetrics } = useTheme();
  const [adsState, setAdsState] = useState(getMobileAdsState);
  const [failed, setFailed] = useState(false);

  useEffect(() => subscribeToMobileAdsState(setAdsState), []);

  useEffect(() => {
    if (!visible) return;
    setFailed(false);
    void initializeMobileAdsWithConsent();
  }, [visible]);

  const cardStyle = useMemo(
    () => getThemedCardStyle(theme, themeConfig, themeMetrics),
    [theme, themeConfig, themeMetrics]
  );

  const ready = adsState.sdkAvailable && adsState.initialized && adsState.canRequestAds;
  if (!visible || !ready || failed) return null;

  const gma = getMobileAdsModule();
  if (!gma) return null;

  const { BannerAd, BannerAdSize } = gma;
  const resolvedUnitId = resolveAdUnitId("banner", unitId);
  if (!resolvedUnitId) return null;

  return (
    <View
      style={[styles.wrapper, cardStyle]}
      accessible
      accessibilityLabel="Advertisement"
    >
      <Text style={[styles.adLabel, { color: theme.textMuted }]}>
        ADVERTISEMENT
      </Text>
      <BannerAd
        unitId={resolvedUnitId}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: adsState.requestNonPersonalizedAdsOnly }}
        onAdFailedToLoad={() => setFailed(true)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 16, // >= 16dp separation from nearby buttons, inputs & tabs
    paddingVertical: 8,
    borderWidth: 1,
    alignItems: "center",
  },
  adLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 10.5,
    letterSpacing: 1.1,
    marginBottom: 4,
  },
});
