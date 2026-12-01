import React, { useEffect, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import type { NativeAd as NativeAdInstance } from "react-native-google-mobile-ads";
import { useTheme } from "../theme";
import {
  ADMOB_NATIVE_UNIT_ID,
  USE_ADMOB_TEST_ADS,
  getMobileAdsModule,
  getMobileAdsState,
  initializeMobileAdsWithConsent,
  subscribeToMobileAdsState,
} from "../lib/mobile-ads";

export function CompliantNativeAdCard() {
  const { theme } = useTheme();
  const [nativeAd, setNativeAd] = useState<NativeAdInstance | null>(null);
  const [adsState, setAdsState] = useState(getMobileAdsState);

  useEffect(
    () => subscribeToMobileAdsState(setAdsState),
    []
  );

  useEffect(() => {
    if (!adsState.initialized || !adsState.canRequestAds) {
      setNativeAd(null);
      return;
    }

    let active = true;
    let loadedAd: NativeAdInstance | null = null;

    void initializeMobileAdsWithConsent()
      .then(async (state) => {
        if (!state.initialized || !state.canRequestAds) return;
        const gma = getMobileAdsModule();
        if (!gma) return;

        const unitId = USE_ADMOB_TEST_ADS
          ? gma.TestIds.NATIVE
          : ADMOB_NATIVE_UNIT_ID;
        const ad = await gma.NativeAd.createForAdRequest(unitId, {
          requestNonPersonalizedAdsOnly: state.requestNonPersonalizedAdsOnly,
        });
        loadedAd = ad;

        if (active) {
          setNativeAd(ad);
        } else {
          ad.destroy();
        }
      })
      .catch((error: unknown) => {
        if (__DEV__) console.warn("Native ad failed to load.", error);
      });

    return () => {
      active = false;
      loadedAd?.destroy();
    };
  }, [
    adsState.canRequestAds,
    adsState.initialized,
    adsState.requestNonPersonalizedAdsOnly,
  ]);

  if (!nativeAd) return null;

  const gma = getMobileAdsModule();
  if (!gma) return null;

  const {
    NativeAdView,
    NativeAsset,
    NativeAssetType,
    NativeMediaView,
  } = gma;

  return (
    <NativeAdView
      nativeAd={nativeAd}
      style={[
        styles.card,
        {
          backgroundColor: theme.surfaceContainer,
          borderColor: theme.outlineVariant,
        },
      ]}
    >
      <Text style={[styles.adLabel, { color: theme.textMuted }]}>
        ADVERTISEMENT
      </Text>
      {nativeAd.mediaContent && <NativeMediaView style={styles.media} />}
      <View style={styles.headingRow}>
        {nativeAd.icon?.url ? (
          <NativeAsset assetType={NativeAssetType.ICON}>
            <Image source={{ uri: nativeAd.icon.url }} style={styles.icon} />
          </NativeAsset>
        ) : null}
        <View style={styles.heading}>
          <NativeAsset assetType={NativeAssetType.HEADLINE}>
            <Text style={[styles.headline, { color: theme.textPrimary }]}>
              {nativeAd.headline}
            </Text>
          </NativeAsset>
          {nativeAd.advertiser ? (
            <NativeAsset assetType={NativeAssetType.ADVERTISER}>
              <Text style={[styles.advertiser, { color: theme.textMuted }]}>
                {nativeAd.advertiser}
              </Text>
            </NativeAsset>
          ) : null}
        </View>
      </View>
      {nativeAd.body ? (
        <NativeAsset assetType={NativeAssetType.BODY}>
          <Text style={[styles.body, { color: theme.textSecondary }]}>
            {nativeAd.body}
          </Text>
        </NativeAsset>
      ) : null}
      {nativeAd.callToAction ? (
        <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
          <Text style={[styles.callToAction, { color: theme.textPrimary }]}>
            {nativeAd.callToAction}
          </Text>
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
  callToAction: {
    alignSelf: "flex-start",
    overflow: "hidden",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: "#E7B84B",
    fontFamily: "Inter_700Bold",
    fontSize: 12,
  },
});
