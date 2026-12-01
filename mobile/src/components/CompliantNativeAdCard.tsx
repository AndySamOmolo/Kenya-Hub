import React, { useEffect, useMemo, useRef, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import type { NativeAd as NativeAdInstance } from "react-native-google-mobile-ads";
import { getThemedButtonStyle, getThemedCardStyle, useTheme } from "../theme";
import { getAccessibleTextColor } from "../lib/theme-engine";
import {
  getMobileAdsModule,
  getMobileAdsState,
  initializeMobileAdsWithConsent,
  resolveAdUnitId,
  subscribeToMobileAdsState,
} from "../lib/mobile-ads";

export function CompliantNativeAdCard({ unitId }: { unitId?: string } = {}) {
  const { theme, themeConfig, themeMetrics, resolvedFonts } = useTheme();
  const [nativeAd, setNativeAd] = useState<NativeAdInstance | null>(null);
  const [adsState, setAdsState] = useState(getMobileAdsState);
  const activeAdRef = useRef<NativeAdInstance | null>(null);

  useEffect(
    () => subscribeToMobileAdsState(setAdsState),
    []
  );

  useEffect(() => {
    const destroyCurrentAd = () => {
      const prev = activeAdRef.current;
      activeAdRef.current = null;
      setNativeAd(null);
      prev?.destroy();
    };

    if (!adsState.initialized || !adsState.canRequestAds) {
      destroyCurrentAd();
      return;
    }

    let active = true;

    void initializeMobileAdsWithConsent()
      .then(async (state) => {
        if (!active || !state.initialized || !state.canRequestAds) return;
        const gma = getMobileAdsModule();
        if (!gma) return;

        const resolvedUnitId = resolveAdUnitId("native", unitId);
        if (!resolvedUnitId) return;

        const ad = await gma.NativeAd.createForAdRequest(resolvedUnitId, {
          requestNonPersonalizedAdsOnly: state.requestNonPersonalizedAdsOnly,
        });

        if (active) {
          const prev = activeAdRef.current;
          activeAdRef.current = ad;
          setNativeAd(ad);
          prev?.destroy();
        } else {
          ad.destroy();
        }
      })
      .catch((error: unknown) => {
        if (__DEV__) console.warn("Native ad failed to load.", error);
      });

    return () => {
      active = false;
      destroyCurrentAd();
    };
  }, [
    adsState.canRequestAds,
    adsState.initialized,
    adsState.requestNonPersonalizedAdsOnly,
    unitId,
  ]);

  const cardStyle = useMemo(
    () => getThemedCardStyle(theme, themeConfig, themeMetrics),
    [theme, themeConfig, themeMetrics]
  );
  const ctaBtnStyle = useMemo(
    () => getThemedButtonStyle(theme, themeConfig, themeMetrics, "primary"),
    [theme, themeConfig, themeMetrics]
  );

  if (!nativeAd) return null;

  const gma = getMobileAdsModule();
  if (!gma) return null;

  const {
    NativeAdView,
    NativeAsset,
    NativeAssetType,
    NativeMediaView,
  } = gma;

  const ctaBg =
    typeof ctaBtnStyle.container.backgroundColor === "string" &&
    ctaBtnStyle.container.backgroundColor !== "transparent"
      ? ctaBtnStyle.container.backgroundColor
      : theme.bgCard;
  const ctaTextColor = getAccessibleTextColor(
    ctaBtnStyle.textColor,
    ctaBg,
    theme.bgPrimary
  );

  return (
    <NativeAdView
      nativeAd={nativeAd}
      style={[
        styles.card,
        cardStyle,
        (themeConfig.surfaceStyle === "frameless" || themeConfig.showCardContainers === false) && {
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: theme.outlineVariant,
          paddingHorizontal: 0,
        },
      ]}
    >
      <Text style={[styles.adLabel, { color: theme.textMuted }]}>
        ADVERTISEMENT
      </Text>
      {nativeAd.mediaContent && (
        <NativeMediaView
          style={[
            styles.media,
            { borderRadius: Math.max(0, Math.round(themeMetrics.cardRadiusPx * 0.72)) },
          ]}
        />
      )}
      <View style={styles.headingRow}>
        {nativeAd.icon?.url ? (
          <NativeAsset assetType={NativeAssetType.ICON}>
            <Image
              source={{ uri: nativeAd.icon.url }}
              style={[
                styles.icon,
                { borderRadius: Math.max(0, Math.round(themeMetrics.cardRadiusPx * 0.5)) },
              ]}
            />
          </NativeAsset>
        ) : null}
        <View style={styles.heading}>
          <NativeAsset assetType={NativeAssetType.HEADLINE}>
            <Text
              style={[
                styles.headline,
                { color: theme.textPrimary, fontFamily: resolvedFonts.heading },
              ]}
            >
              {nativeAd.headline}
            </Text>
          </NativeAsset>
          {nativeAd.advertiser ? (
            <NativeAsset assetType={NativeAssetType.ADVERTISER}>
              <Text
                style={[
                  styles.advertiser,
                  { color: theme.textMuted, fontFamily: resolvedFonts.body },
                ]}
              >
                {nativeAd.advertiser}
              </Text>
            </NativeAsset>
          ) : null}
        </View>
      </View>
      {nativeAd.body ? (
        <NativeAsset assetType={NativeAssetType.BODY}>
          <Text
            style={[
              styles.body,
              { color: theme.textSecondary, fontFamily: resolvedFonts.body },
            ]}
          >
            {nativeAd.body}
          </Text>
        </NativeAsset>
      ) : null}
      {nativeAd.callToAction ? (
        <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
          <View style={[styles.callToActionWrap, ctaBtnStyle.container]}>
            <Text
              style={[
                styles.callToActionText,
                { color: ctaTextColor, fontFamily: resolvedFonts.bold },
              ]}
            >
              {nativeAd.callToAction}
            </Text>
          </View>
        </NativeAsset>
      ) : null}
    </NativeAdView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    marginTop: 16,
    marginBottom: 8,
    gap: 10,
  },
  adLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 1,
  },
  media: {
    width: "100%",
    height: 180,
    borderRadius: 10,
    overflow: "hidden",
  },
  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 8,
  },
  heading: {
    flex: 1,
    gap: 3,
  },
  headline: {
    fontFamily: "Outfit_700Bold",
    fontSize: 16,
  },
  advertiser: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
  },
  body: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    lineHeight: 19,
  },
  callToActionWrap: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  callToActionText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
  },
});
