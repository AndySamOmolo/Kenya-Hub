import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { AndroidTopAppBar, KenyaStripe, getThemedChipStyle, triggerHaptic, useTheme } from "../src/theme";
import { ThemeSettingsView } from "../src/components/ThemeSettingsView";
import { ThemedIcon } from "../src/components/ThemedIcon";
import { useAppLanguage } from "../src/lib/i18n";
import { getAccessibleTextColor, getContrastInk } from "../src/lib/theme-engine";

export default function SettingsScreen() {
  const router = useRouter();
  const { theme, themeConfig, themeMetrics } = useTheme();
  const { language, setLanguage, t } = useAppLanguage();

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={[styles.container, { backgroundColor: theme.bgPrimary }]}
    >
      <KenyaStripe />
      <AndroidTopAppBar
        title={t("settings.title")}
        subtitle={t("settings.subtitle")}
        onBack={() => (router.canGoBack() ? router.back() : router.replace("/(tabs)"))}
        showThemeToggle={false}
      />
      <View
        style={[
          styles.langBanner,
          {
            backgroundColor: theme.surfaceContainer,
            borderBottomColor: theme.outlineVariant,
          },
        ]}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
          <ThemedIcon
            name="language-outline"
            size={18}
            color={getAccessibleTextColor(
              theme.gold,
              theme.surfaceContainer,
              theme.bgPrimary,
              3
            )}
          />
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.textPrimary, fontSize: 13, fontWeight: "700" }}>
              {t("lang.title")}
            </Text>
            <Text style={{ color: theme.textSecondary, fontSize: 11 }} numberOfLines={1}>
              {t("lang.subtitle")}
            </Text>
          </View>
        </View>
        <View style={styles.langPills}>
          {(["en", "sw"] as const).map((lang) => {
            const active = language === lang;
            const chip = getThemedChipStyle(theme, themeConfig, themeMetrics, active);
            return (
              <Pressable
                key={lang}
                onPress={() => {
                  triggerHaptic(6);
                  setLanguage(lang);
                }}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`Use ${lang === "en" ? "English" : "Kiswahili"}`}
                style={[
                  styles.langPill,
                  chip.container,
                  active && themeConfig.showChipContainers !== false && {
                    backgroundColor: theme.gold,
                    borderColor: theme.gold,
                  },
                ]}
              >
                <Text
                  style={{
                    color:
                      active && themeConfig.showChipContainers !== false
                        ? getAccessibleTextColor(
                            getContrastInk(theme.gold),
                            theme.gold,
                            theme.bgPrimary
                          )
                        : chip.textColor,
                    fontSize: 11.5,
                    fontWeight: "700",
                    includeFontPadding: false,
                  }}
                >
                  {lang === "en" ? "English" : "Kiswahili"}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <ThemeSettingsView />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  langBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  langPills: {
    flexDirection: "row",
    gap: 6,
  },
  langPill: {
    minHeight: 30,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
});
