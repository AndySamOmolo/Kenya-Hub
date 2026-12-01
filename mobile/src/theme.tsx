import React, { createContext, useContext, useState, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
  Vibration,
  Appearance,
  useColorScheme,
  type StyleProp,
  type ViewStyle,
  type TextStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BrandLogo } from "./components/BrandLogo";
import {
  DEFAULT_THEME_CONFIG,
  THEME_PRESETS,
  PRESET_SIGNATURE_LOOKS,
  APP_LOOK_PROFILES,
  resolveThemeColors,
  resolveThemeMetrics,
  parseThemeConfigJson,
  exportThemeConfigJson,
  resolveFontPairFamilies,
  hexToRgba,
  mixHex,
  getContrastInk,
  isValidHexColor,
  type ThemeConfig,
  type ThemeMetrics,
  type ThemeMode,
  type CustomColorsConfig,
  type HapticStrength,
  type PressEffect,
} from "./lib/theme-engine";

export { hexToRgba, mixHex, getContrastInk, isValidHexColor };
export type { ThemeConfig, ThemeMetrics, ThemeMode, CustomColorsConfig, HapticStrength, PressEffect };

export const darkColors = {
  isDark: true,
  // Cultural Flag Colors
  kenyaBlack: "#1A1108",
  kenyaRed: "#BE2126",
  kenyaRedLight: "#F07171",
  kenyaGreen: "#006B3F",
  kenyaGreenLight: "#2FA463",
  kenyaWhite: "#FAF7F2",
  gold: "#C8961E",
  goldLight: "#E8BE5A",
  sky: "#1A8BD1",
  skyLight: "#5BBFEA",
  earth: "#8B4513",
  earthLight: "#B87A4B",

  // Theme Surfaces (Dark — Material 3 Surface Containers)
  bgPrimary: "#0E0C0A",
  bgSecondary: "#161310",
  bgCard: "#1E1A17",
  bgCardHover: "#27221E",
  bgElevated: "#2B2621",
  surfaceContainerLowest: "#090806",
  surfaceContainerLow: "#161310",
  surfaceContainer: "#1E1A17",
  surfaceContainerHigh: "#28231F",
  surfaceContainerHighest: "#332D28",
  primaryContainer: "rgba(200, 150, 30, 0.22)",
  onPrimaryContainer: "#F5D77F",
  secondaryContainer: "rgba(47, 164, 99, 0.18)",
  onSecondaryContainer: "#7BE0A8",
  border: "#6E665C",
  borderLight: "#7D7469",
  borderAccent: "#8F8578",
  outline: "#8C8070",
  outlineVariant: "#6E665C",
  rippleColor: "rgba(232, 190, 90, 0.18)",
  textPrimary: "#F4EFEA",
  text: "#F4EFEA",
  surface: "#1E1A17",
  textSecondary: "#B8AEA2",
  textMuted: "#A3988A",
  warningAmber: "#FBBF24",
  lockedText: "#A39A8C",
  lockedBadgeText: "#B8B0A3",
};

export const lightColors = {
  isDark: false,
  // Cultural Flag Colors
  kenyaBlack: "#1A1108",
  kenyaRed: "#BE2126",
  kenyaRedLight: "#B91C1C",
  kenyaGreen: "#006B3F",
  kenyaGreenLight: "#167A40",
  kenyaWhite: "#FFFFFF",
  gold: "#B8860B",
  goldLight: "#C8961E",
  sky: "#1570A6",
  skyLight: "#1A8BD1",
  earth: "#8B4513",
  earthLight: "#A05A2C",

  // Theme Surfaces (Light — Material 3 Warm Kenyan Tonal Palette)
  bgPrimary: "#FAF7F2",
  bgSecondary: "#F2ECE4",
  bgCard: "#FFFFFF",
  bgCardHover: "#F7F2EA",
  bgElevated: "#EFE9DF",
  surfaceContainerLowest: "#FFFFFF",
  surfaceContainerLow: "#F6F1E9",
  surfaceContainer: "#F0EAE1",
  surfaceContainerHigh: "#EAE3D9",
  surfaceContainerHighest: "#E3DCD1",
  primaryContainer: "rgba(184, 134, 11, 0.16)",
  onPrimaryContainer: "#5C4000",
  secondaryContainer: "rgba(0, 107, 63, 0.12)",
  onSecondaryContainer: "#004D2C",
  border: "#8C8275",
  borderLight: "#7A7064",
  borderAccent: "#6E6559",
  outline: "#7D7163",
  outlineVariant: "#8C8275",
  rippleColor: "rgba(184, 134, 11, 0.14)",
  textPrimary: "#1A1108",
  text: "#1A1108",
  surface: "#FFFFFF",
  textSecondary: "#544838",
  textMuted: "#63594D",
  warningAmber: "#92400E",
  lockedText: "#5C503E",
  lockedBadgeText: "#4A4032",
};

export type ThemeColors = typeof darkColors;

export const fonts = {
  headingRegular: "Outfit_400Regular",
  headingMedium: "Outfit_500Medium",
  headingSemiBold: "Outfit_600SemiBold",
  heading: "Outfit_700Bold",
  headingExtraBold: "Outfit_800ExtraBold",
  headingBlack: "Outfit_900Black",
  body: "Inter_400Regular",
  bodyMedium: "Inter_500Medium",
  bodySemiBold: "Inter_600SemiBold",
  bodyBold: "Inter_700Bold",
};

export const typography: Record<
  "h1" | "h2" | "title" | "subtitle" | "body" | "bodyBold" | "caption" | "mono",
  TextStyle
> = {
  h1: {
    fontFamily: fonts.headingExtraBold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.3,
    includeFontPadding: false,
  },
  h2: {
    fontFamily: fonts.heading,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.2,
    includeFontPadding: false,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 15,
    lineHeight: 21,
    includeFontPadding: false,
  },
  subtitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
    lineHeight: 18,
    includeFontPadding: false,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    lineHeight: 20,
    includeFontPadding: false,
  },
  bodyBold: {
    fontFamily: fonts.bodyBold,
    fontSize: 13.5,
    lineHeight: 20,
    includeFontPadding: false,
  },
  caption: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11.5,
    lineHeight: 16,
    includeFontPadding: false,
  },
  mono: {
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    fontSize: 12.5,
    lineHeight: 18,
    includeFontPadding: false,
  },
};

// Default export for backward compatibility
export const colors = darkColors;

export const categoryColorMap: Record<string, string> = {
  "finance-tax": "#C8961E",
  "education-cbc": "#1A8BD1",
  "utilities-energy": "#F5A623",
  "government-legal": "#BE2126",
  "transport-travel": "#2FA463",
  "health-wellness": "#E05A5A",
  "business-investment": "#B87A4B",
  "language-learning": "#C75B39",
  "data-reference": "#5BBFEA",
  "agriculture-environment": "#006B3F",
};

// Global runtime flags synchronized from ThemeProvider
let _globalHapticsEnabled = true;
let _globalHapticDurationMs = 8;
let _globalReduceMotion = false;
let _globalPressEffect: PressEffect = "scale-ripple";

const HAPTIC_STRENGTH_MS: Record<HapticStrength, number> = {
  off: 0,
  light: 8,
  medium: 16,
  strong: 28,
};

const ANDROID_RIPPLE_CACHE = new Map<string, { color: string; borderless: boolean }>();
const ANDROID_RIPPLE_CACHE_MAX = 128;

export function androidRipple(color?: string, borderless = false) {
  const key = `${_globalPressEffect}|${color || ""}|${borderless}`;
  const cached = ANDROID_RIPPLE_CACHE.get(key);
  if (cached) return cached;
  const val =
    _globalPressEffect === "none" || _globalPressEffect === "opacity-only"
      ? { color: "transparent", borderless }
      : { color: color || "rgba(232, 190, 90, 0.16)", borderless };
  if (ANDROID_RIPPLE_CACHE.size >= ANDROID_RIPPLE_CACHE_MAX) {
    const firstKey = ANDROID_RIPPLE_CACHE.keys().next().value;
    if (firstKey !== undefined) ANDROID_RIPPLE_CACHE.delete(firstKey);
  }
  ANDROID_RIPPLE_CACHE.set(key, val);
  return val;
}

export function pressableStyle(
  baseStyle?: StyleProp<ViewStyle>,
  pressedStyle?: StyleProp<ViewStyle>,
  scaleOnPress = true
) {
  return ({ pressed }: { pressed: boolean }): StyleProp<ViewStyle> => [
    baseStyle,
    pressed && _globalPressEffect !== "none" && {
      opacity:
        _globalPressEffect === "ripple-only"
          ? 0.96
          : _globalReduceMotion
          ? 0.92
          : 0.84,
      transform:
        scaleOnPress && !_globalReduceMotion && _globalPressEffect === "scale-ripple"
          ? [{ scale: 0.985 }]
          : undefined,
    },
    pressed && pressedStyle,
  ];
}

export function triggerHaptic(durationMs?: number) {
  if (!_globalHapticsEnabled || _globalHapticDurationMs <= 0) return;
  const numericDuration =
    typeof durationMs === "number" && Number.isFinite(durationMs)
      ? durationMs
      : undefined;
  const effectiveDuration =
    numericDuration !== undefined
      ? Math.max(1, Math.round((numericDuration / 10) * _globalHapticDurationMs))
      : _globalHapticDurationMs;
  if (!Number.isFinite(effectiveDuration) || effectiveDuration <= 0) return;
  try {
    if (Platform.OS === "android" || Platform.OS === "ios") {
      Vibration.vibrate(effectiveDuration);
    }
  } catch {
    // Ignore on unsupported devices
  }
}

export function parseSavedTools(raw: string | null | undefined): string[] {
  if (!raw || !raw.trim()) return [];
  const trimmed = raw.trim();
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return Array.from(
          new Set(
            parsed
              .filter((item): item is string => typeof item === "string")
              .map((s) => s.trim())
              .filter(Boolean)
          )
        );
      }
    } catch {
      // Fall back to comma split below
    }
  }
  return Array.from(
    new Set(
      trimmed
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
}

export function serializeSavedTools(slugs: string[]): string {
  const unique = Array.from(new Set(slugs.map((s) => s.trim()).filter(Boolean)));
  return JSON.stringify(unique);
}

const THEME_CONFIG_STORAGE_KEY = "kh-theme-config";
const SAVED_THEMES_STORAGE_KEY = "kh-saved-themes";

export interface SavedCustomTheme {
  id: string;
  name: string;
  createdAt: string;
  swatches: [string, string, string, string];
  config: ThemeConfig;
}

interface ThemeContextType {
  theme: ThemeColors;
  colors: ThemeColors;
  isDark: boolean;
  themeReady: boolean;
  themeKey: string;
  themeConfig: ThemeConfig;
  themeConfigVersion: number;
  themeMetrics: ThemeMetrics;
  resolvedFonts: { heading: string; body: string; bold: string };
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  updateThemeConfig: (patch: Partial<ThemeConfig>) => void;
  updateCustomColor: (key: keyof CustomColorsConfig, hex: string | undefined) => void;
  applyThemePreset: (presetId: string, forceMode?: "dark" | "light", applyFullLook?: boolean) => void;
  applyAppLookProfile: (profileId: string) => void;
  resetThemeConfig: () => void;
  importThemeJson: (raw: string) => boolean;
  exportThemeJson: () => string;
}

const defaultMetrics = resolveThemeMetrics(DEFAULT_THEME_CONFIG);

export function buildThemeKey(cfg: ThemeConfig, colorsObj: ThemeColors, dark: boolean): string {
  const customSig = Object.entries(cfg.customColors || {})
    .filter(([, v]) => Boolean(v))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v}`)
    .join(",");
  return [
    dark ? "d" : "l",
    cfg.presetId,
    cfg.oledBlack ? "oled" : "",
    cfg.accentIntensity,
    cfg.readingTint,
    cfg.colorBlindMode,
    cfg.highContrastBorders ? "hc" : "",
    colorsObj.bgPrimary,
    colorsObj.surfaceContainer,
    colorsObj.gold,
    colorsObj.kenyaGreen,
    colorsObj.outlineVariant,
    cfg.surfaceStyle,
    cfg.borderWidth,
    cfg.cardRadius,
    cfg.buttonRadius,
    cfg.cardShadowIntensity,
    cfg.cardAccentStyle,
    cfg.iconBadgeStyle,
    cfg.iconPack,
    cfg.inputStyle,
    cfg.buttonStyle,
    cfg.homeLayout,
    cfg.density,
    cfg.screenPadding,
    cfg.pillBarLayout,
    cfg.pillShape,
    cfg.pillSize,
    cfg.iconScale,
    cfg.buttonSize,
    cfg.cardPadding,
    cfg.tabBarSize,
    cfg.appBarSize,
    cfg.tabBarStyle,
    cfg.tabBarLabels ? "1" : "0",
    cfg.menuIndicatorStyle,
    cfg.quickMenuPosition,
    cfg.fontPair,
    cfg.fontScale,
    cfg.lineHeightScale,
    cfg.letterSpacingOffset,
    cfg.headingTransform,
    cfg.numericStyle,
    cfg.headerAlignment,
    cfg.appBarStyle,
    cfg.showKenyaStripe ? cfg.stripeThickness : "nostripe",
    cfg.horizontalScrollbarStyle,
    cfg.horizontalScrollbarThickness,
    cfg.verticalScrollbarStyle,
    cfg.progressBarStyle,
    cfg.dividerStyle,
    cfg.sectionHeaderStyle,
    cfg.pressEffect,
    cfg.showCardIcons ? "1" : "0",
    cfg.showTabIcons ? "1" : "0",
    cfg.showCardDescriptions ? "1" : "0",
    cfg.showCategoryBadges ? "1" : "0",
    cfg.showTrailingArrows ? "1" : "0",
    cfg.showHomeGreeting ? "1" : "0",
    cfg.showDailyWidgets ? "1" : "0",
    cfg.showOfflinePill ? "1" : "0",
    cfg.showCardContainers !== false ? "1" : "0",
    cfg.showNestedContainers !== false ? "1" : "0",
    cfg.showStatContainers !== false ? "1" : "0",
    cfg.showIconContainers !== false ? "1" : "0",
    cfg.showChipContainers !== false ? "1" : "0",
    customSig,
  ].join("|");
}

const ThemeContext = createContext<ThemeContextType>({
  theme: darkColors,
  colors: darkColors,
  isDark: true,
  themeReady: false,
  themeKey: buildThemeKey(DEFAULT_THEME_CONFIG, darkColors, true),
  themeConfig: DEFAULT_THEME_CONFIG,
  themeConfigVersion: 0,
  themeMetrics: defaultMetrics,
  resolvedFonts: { heading: "Outfit_700Bold", body: "Inter_400Regular", bold: "Inter_700Bold" },
  toggleTheme: () => {},
  setThemeMode: () => {},
  updateThemeConfig: () => {},
  updateCustomColor: () => {},
  applyThemePreset: () => {},
  applyAppLookProfile: () => {},
  resetThemeConfig: () => {},
  importThemeJson: () => false,
  exportThemeJson: () => exportThemeConfigJson(DEFAULT_THEME_CONFIG),
});

export interface SavedThemesContextType {
  savedThemes: SavedCustomTheme[];
  saveCustomTheme: (name: string) => SavedCustomTheme | null;
  applySavedTheme: (id: string) => void;
  deleteSavedTheme: (id: string) => void;
}

const SavedThemesContext = createContext<SavedThemesContextType>({
  savedThemes: [],
  saveCustomTheme: () => null,
  applySavedTheme: () => {},
  deleteSavedTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useColorScheme();
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(DEFAULT_THEME_CONFIG);
  const [savedThemes, setSavedThemes] = useState<SavedCustomTheme[]>([]);
  const [themeReady, setThemeReady] = useState<boolean>(false);
  const [themeConfigVersion, setThemeConfigVersion] = useState(0);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.multiGet([THEME_CONFIG_STORAGE_KEY, "kh-theme"])
      .then((entries) => {
        if (!mounted) return;
        const map = new Map(entries);
        const rawConfig = map.get(THEME_CONFIG_STORAGE_KEY) ?? null;
        const legacyMode = map.get("kh-theme") ?? null;
        if (rawConfig) {
          const parsed = parseThemeConfigJson(rawConfig);
          if (parsed) {
            setThemeConfig(parsed);
            return;
          }
        }
        if (legacyMode === "light" || legacyMode === "dark") {
          setThemeConfig((prev) => ({ ...prev, mode: legacyMode }));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!mounted) return;
        setThemeReady(true);
        // Deferred load of saved custom themes so initial paint is never blocked
        AsyncStorage.getItem(SAVED_THEMES_STORAGE_KEY)
          .then((rawSaved) => {
            if (!mounted || !rawSaved) return;
            try {
              const arr = JSON.parse(rawSaved);
              if (Array.isArray(arr)) {
                const valid: SavedCustomTheme[] = [];
                for (const item of arr) {
                  if (!item || typeof item !== "object" || typeof item.id !== "string" || typeof item.name !== "string") continue;
                  const parsedCfg = parseThemeConfigJson(JSON.stringify(item.config || {}));
                  if (!parsedCfg) continue;
                  valid.push({
                    id: item.id,
                    name: item.name,
                    createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString(),
                    swatches: Array.isArray(item.swatches) && item.swatches.length === 4 ? item.swatches : ["#0E0C0A", "#1E1A17", "#C8961E", "#006B3F"],
                    config: parsedCfg,
                  });
                }
                setSavedThemes(valid);
              }
            } catch {}
          })
          .catch(() => {});
      });
    return () => {
      mounted = false;
    };
  }, []);

  const persistTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingPersistConfigRef = React.useRef<ThemeConfig | null>(null);

  const flushPersistConfig = React.useCallback((next: ThemeConfig) => {
    AsyncStorage.setItem(THEME_CONFIG_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
    if (next.mode === "light" || next.mode === "dark") {
      AsyncStorage.setItem("kh-theme", next.mode).catch(() => {});
    } else {
      AsyncStorage.removeItem("kh-theme").catch(() => {});
    }
  }, []);

  const persistConfig = React.useCallback(
    (next: ThemeConfig) => {
      pendingPersistConfigRef.current = next;
      if (persistTimerRef.current) {
        clearTimeout(persistTimerRef.current);
      }
      persistTimerRef.current = setTimeout(() => {
        persistTimerRef.current = null;
        const toWrite = pendingPersistConfigRef.current;
        pendingPersistConfigRef.current = null;
        if (toWrite) {
          flushPersistConfig(toWrite);
        }
      }, 300);
    },
    [flushPersistConfig]
  );

  useEffect(() => {
    return () => {
      if (persistTimerRef.current) {
        clearTimeout(persistTimerRef.current);
        persistTimerRef.current = null;
      }
      const pending = pendingPersistConfigRef.current;
      pendingPersistConfigRef.current = null;
      if (pending) {
        flushPersistConfig(pending);
      }
    };
  }, [flushPersistConfig]);

  const isDark =
    themeConfig.mode === "dark"
      ? true
      : themeConfig.mode === "light"
      ? false
      : systemColorScheme !== "light";

  useEffect(() => {
    _globalHapticsEnabled = themeConfig.hapticsEnabled;
    _globalHapticDurationMs = HAPTIC_STRENGTH_MS[themeConfig.hapticStrength] ?? 8;
    _globalReduceMotion = themeConfig.reduceMotion;
    _globalPressEffect = themeConfig.pressEffect ?? "scale-ripple";
  }, [themeConfig.hapticsEnabled, themeConfig.hapticStrength, themeConfig.reduceMotion, themeConfig.pressEffect]);

  useEffect(() => {
    try {
      Appearance.setColorScheme?.(themeConfig.mode === "system" ? null : isDark ? "dark" : "light");
    } catch {}
  }, [isDark, themeConfig.mode]);

  const toggleTheme = React.useCallback(() => {
    triggerHaptic(8);
    setThemeConfig((prev) => {
      const currentDark =
        prev.mode === "dark" ? true : prev.mode === "light" ? false : systemColorScheme !== "light";
      const nextMode: ThemeMode = currentDark ? "light" : "dark";
      const next = { ...prev, mode: nextMode };
      persistConfig(next);
      return next;
    });
  }, [persistConfig, systemColorScheme]);

  const setThemeMode = React.useCallback(
    (mode: ThemeMode) => {
      triggerHaptic(6);
      setThemeConfig((prev) => {
        const next = { ...prev, mode };
        persistConfig(next);
        return next;
      });
    },
    [persistConfig]
  );

  const updateThemeConfig = React.useCallback(
    (patch: Partial<ThemeConfig>) => {
      setThemeConfig((prev) => {
        const next = { ...prev, ...patch };
        persistConfig(next);
        return next;
      });
      setThemeConfigVersion((v) => v + 1);
    },
    [persistConfig]
  );

  const updateCustomColor = React.useCallback(
    (key: keyof CustomColorsConfig, hex: string | undefined) => {
      setThemeConfig((prev) => {
        const nextCustom = { ...prev.customColors };
        if (!hex || !hex.trim()) {
          delete nextCustom[key];
        } else if (isValidHexColor(hex.trim())) {
          nextCustom[key] = hex.trim();
        } else {
          return prev;
        }
        const next = { ...prev, customColors: nextCustom };
        persistConfig(next);
        return next;
      });
    },
    [persistConfig]
  );

  const applyThemePreset = React.useCallback(
    (presetId: string, forceMode?: "dark" | "light", applyFullLook = true) => {
      triggerHaptic(10);
      const isCraftPreset = presetId in PRESET_SIGNATURE_LOOKS;
      if (!isCraftPreset && !THEME_PRESETS.some((p) => p.id === presetId)) return;
      const sigLook = applyFullLook ? PRESET_SIGNATURE_LOOKS[presetId] : undefined;
      setThemeConfig((prev) => {
        const next: ThemeConfig = sigLook
          ? {
              ...DEFAULT_THEME_CONFIG,
              ...sigLook,
              presetId,
              customColors: {},
              mode: forceMode ? forceMode : prev.mode,
              // Preserve user accessibility & visibility preferences
              fontScale: prev.fontScale,
              colorBlindMode: prev.colorBlindMode,
              reduceMotion: prev.reduceMotion,
              hapticsEnabled: prev.hapticsEnabled,
              hapticStrength: prev.hapticStrength,
            }
          : {
              ...prev,
              presetId,
              customColors: {},
              mode: forceMode ? forceMode : prev.mode,
            };
        persistConfig(next);
        return next;
      });
    },
    [persistConfig]
  );

  const applyAppLookProfile = React.useCallback(
    (profileId: string) => {
      const profile = APP_LOOK_PROFILES.find((p) => p.id === profileId);
      if (!profile) return;
      triggerHaptic(10);
      if (profile.id === "kenyahub-classic") {
        setThemeConfig((prev) => {
          const next: ThemeConfig = {
            ...DEFAULT_THEME_CONFIG,
            hapticsEnabled: prev.hapticsEnabled,
            hapticStrength: prev.hapticStrength,
            reduceMotion: prev.reduceMotion,
            highContrastBorders: prev.highContrastBorders,
            colorBlindMode: prev.colorBlindMode,
            fontScale: prev.fontScale,
            customColors: {},
          };
          persistConfig(next);
          return next;
        });
        return;
      }
      setThemeConfig((prev) => {
        const next: ThemeConfig = {
          ...DEFAULT_THEME_CONFIG,
          hapticsEnabled: prev.hapticsEnabled,
          hapticStrength: prev.hapticStrength,
          reduceMotion: prev.reduceMotion,
          highContrastBorders: prev.highContrastBorders,
          colorBlindMode: prev.colorBlindMode,
          fontScale: prev.fontScale,
          ...profile.config,
          customColors: profile.config.customColors ?? {},
        };
        persistConfig(next);
        return next;
      });
    },
    [persistConfig]
  );

  const persistSavedThemes = React.useCallback((next: SavedCustomTheme[]) => {
    AsyncStorage.setItem(SAVED_THEMES_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const saveCustomTheme = React.useCallback(
    (rawName: string): SavedCustomTheme | null => {
      const cleanName = rawName.trim().slice(0, 32);
      if (!cleanName) return null;
      triggerHaptic(10);
      const resolved = resolveThemeColors(darkColors, lightColors, themeConfig, isDark);
      const snapshot: ThemeConfig = {
        ...themeConfig,
        customColors: { ...themeConfig.customColors },
      };
      const entry: SavedCustomTheme = {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName,
        createdAt: new Date().toISOString(),
        swatches: [resolved.bgPrimary, resolved.surfaceContainer, resolved.gold, resolved.kenyaGreen],
        config: snapshot,
      };
      setSavedThemes((prev) => {
        const filtered = prev.filter((t) => t.name.toLowerCase() !== cleanName.toLowerCase());
        const next = [entry, ...filtered].slice(0, 20);
        persistSavedThemes(next);
        return next;
      });
      return entry;
    },
    [themeConfig, isDark, persistSavedThemes]
  );

  const applySavedTheme = React.useCallback(
    (id: string) => {
      const found = savedThemes.find((t) => t.id === id);
      if (!found) return;
      triggerHaptic(8);
      const next: ThemeConfig = {
        ...found.config,
        customColors: { ...found.config.customColors },
      };
      setThemeConfig(next);
      persistConfig(next);
    },
    [savedThemes, persistConfig]
  );

  const deleteSavedTheme = React.useCallback(
    (id: string) => {
      triggerHaptic(8);
      setSavedThemes((prev) => {
        const next = prev.filter((t) => t.id !== id);
        persistSavedThemes(next);
        return next;
      });
    },
    [persistSavedThemes]
  );

  const resetThemeConfig = React.useCallback(() => {
    triggerHaptic(12);
    setThemeConfig(DEFAULT_THEME_CONFIG);
    persistConfig(DEFAULT_THEME_CONFIG);
  }, [persistConfig]);

  const importThemeJson = React.useCallback(
    (raw: string): boolean => {
      const parsed = parseThemeConfigJson(raw);
      if (!parsed) return false;
      triggerHaptic(10);
      setThemeConfig(parsed);
      persistConfig(parsed);
      return true;
    },
    [persistConfig]
  );

  const exportThemeJson = React.useCallback(
    () => exportThemeConfigJson(themeConfig),
    [themeConfig]
  );

  const theme = React.useMemo(
    () => resolveThemeColors(darkColors, lightColors, themeConfig, isDark) as ThemeColors,
    [themeConfig, isDark]
  );

  const themeMetrics = React.useMemo(
    () => resolveThemeMetrics(themeConfig),
    [themeConfig]
  );

  const resolvedFonts = React.useMemo(
    () => resolveFontPairFamilies(themeConfig.fontPair, Platform.OS === "ios"),
    [themeConfig.fontPair]
  );

  const themeKey = React.useMemo(() => buildThemeKey(themeConfig, theme, isDark), [themeConfig, theme, isDark]);

  const ctxValue = React.useMemo(
    () => ({
      theme,
      colors: theme,
      isDark,
      themeReady,
      themeKey,
      themeConfig,
      themeConfigVersion,
      themeMetrics,
      resolvedFonts,
      toggleTheme,
      setThemeMode,
      updateThemeConfig,
      updateCustomColor,
      applyThemePreset,
      applyAppLookProfile,
      resetThemeConfig,
      importThemeJson,
      exportThemeJson,
    }),
    [
      theme,
      isDark,
      themeReady,
      themeKey,
      themeConfig,
      themeConfigVersion,
      themeMetrics,
      resolvedFonts,
      toggleTheme,
      setThemeMode,
      updateThemeConfig,
      updateCustomColor,
      applyThemePreset,
      applyAppLookProfile,
      resetThemeConfig,
      importThemeJson,
      exportThemeJson,
    ]
  );

  const savedThemesCtxValue = React.useMemo(
    () => ({
      savedThemes,
      saveCustomTheme,
      applySavedTheme,
      deleteSavedTheme,
    }),
    [savedThemes, saveCustomTheme, applySavedTheme, deleteSavedTheme]
  );

  return (
    <ThemeContext.Provider value={ctxValue}>
      <SavedThemesContext.Provider value={savedThemesCtxValue}>
        {children}
      </SavedThemesContext.Provider>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function useSavedThemes() {
  return useContext(SavedThemesContext);
}

export function useDynamicStyles<
  T extends StyleSheet.NamedStyles<T> | StyleSheet.NamedStyles<any>
>(
  creator: (
    theme: ThemeColors,
    metrics?: ThemeMetrics,
    resolvedFonts?: { heading: string; body: string; bold: string },
    themeConfig?: ThemeConfig
  ) => T
): { theme: ThemeColors; isDark: boolean; metrics: ThemeMetrics; styles: T } {
  const { theme, isDark, themeMetrics, resolvedFonts, themeConfig } = useTheme();
  const styles = React.useMemo(
    () => creator(theme, themeMetrics, resolvedFonts, themeConfig),
    [theme, themeMetrics, resolvedFonts, themeConfig]
  );
  return React.useMemo(
    () => ({ theme, isDark, metrics: themeMetrics, styles }),
    [theme, isDark, themeMetrics, styles]
  );
}

export interface ThemedCardStyle extends ViewStyle {
  borderRadius: number;
  borderWidth: number;
  borderColor: string;
  backgroundColor: string;
  elevation: number;
  shadowOpacity: number;
  borderLeftWidth?: number;
  borderLeftColor?: string;
  borderTopWidth?: number;
  borderTopColor?: string;
  borderBottomWidth?: number;
  borderBottomColor?: string;
  borderRightWidth?: number;
  borderRightColor?: string;
  borderStyle?: "solid" | "dashed" | "dotted";
  maxWidth?: "100%";
  overflow?: "hidden" | "visible";
}

/**
 * Computes a complete themed card container style obeying cardRadius, borderWidth,
 * surfaceStyle, cardShadowIntensity, and cardAccentStyle.
 */
export function getThemedCardStyle(
  theme: ThemeColors,
  themeConfig: ThemeConfig,
  themeMetrics: ThemeMetrics
): ThemedCardStyle {
  if (themeConfig.surfaceStyle === "frameless" || themeConfig.showCardContainers === false) {
    return {
      borderRadius: 0,
      borderWidth: 0,
      borderColor: "transparent",
      backgroundColor: "transparent",
      elevation: 0,
      shadowColor: "#000000",
      shadowOpacity: 0,
      shadowRadius: 0,
      shadowOffset: { width: 0, height: 0 },
    };
  }
  const borderRadius = themeMetrics.cardRadiusPx;
  let borderWidth = themeMetrics.borderWidthPx;
  let borderColor = themeConfig.highContrastBorders
    ? theme.textPrimary
    : theme.outlineVariant;
  let backgroundColor = theme.surfaceContainer;

  switch (themeConfig.surfaceStyle) {
    case "flat":
      backgroundColor = theme.bgSecondary;
      borderWidth = 0;
      borderColor = "transparent";
      break;
    case "outlined":
      backgroundColor = "transparent";
      borderColor = themeConfig.highContrastBorders ? theme.textPrimary : theme.outline;
      borderWidth = Math.max(1.5, borderWidth);
      break;
    case "glass":
      backgroundColor = hexToRgba(theme.surfaceContainer, theme.isDark ? 0.62 : 0.74);
      borderColor = hexToRgba(theme.textPrimary, theme.isDark ? 0.2 : 0.14);
      borderWidth = Math.max(1, borderWidth);
      break;
    case "tonal":
      backgroundColor = mixHex(theme.surfaceContainer, theme.gold, theme.isDark ? 0.11 : 0.08);
      borderWidth = 0;
      borderColor = "transparent";
      break;
    case "crisp":
      backgroundColor = theme.surfaceContainerLowest;
      borderColor = theme.outline;
      borderWidth = Math.max(1, borderWidth);
      break;
    case "paper-ink":
      backgroundColor = mixHex(theme.bgCard, theme.isDark ? "#231B12" : "#F8F0DF", 0.35);
      borderColor = hexToRgba(theme.textPrimary, 0.24);
      borderWidth = Math.max(1, borderWidth);
      break;
    case "neo-brutal":
      backgroundColor = theme.isDark ? theme.surfaceContainerHigh : theme.bgCard;
      borderColor = theme.textPrimary;
      borderWidth = Math.max(2, borderWidth);
      break;
    case "inset-tray":
      backgroundColor = theme.isDark ? "#080808" : theme.surfaceContainerLow;
      borderColor = hexToRgba(theme.outline, 0.75);
      borderWidth = Math.max(1, borderWidth);
      break;
    case "braun-chassis":
      backgroundColor = theme.isDark ? theme.surfaceContainer : theme.surfaceContainerLow;
      borderColor = theme.outline;
      borderWidth = Math.max(1, borderWidth);
      break;
    case "swiss-ledger":
      backgroundColor = theme.isDark ? theme.bgCard : theme.surfaceContainerLowest;
      borderColor = theme.textPrimary;
      borderWidth = Math.max(1.5, borderWidth);
      break;
    case "riso-overprint":
      backgroundColor = theme.bgCard;
      borderColor = theme.isDark ? theme.gold : theme.outline;
      borderWidth = Math.max(2, borderWidth);
      break;
    case "horology-bezel":
      backgroundColor = theme.isDark ? theme.surfaceContainer : theme.bgCard;
      borderColor = theme.gold;
      borderWidth = Math.max(1.25, borderWidth);
      break;
    case "avionics-panel":
      backgroundColor = theme.isDark ? theme.bgSecondary : theme.surfaceContainerLow;
      borderColor = theme.outline;
      borderWidth = Math.max(1.75, borderWidth);
      break;
    case "ceramic-glaze":
      backgroundColor = theme.isDark ? theme.surfaceContainer : theme.bgCard;
      borderColor = hexToRgba(theme.outline, 0.65);
      borderWidth = Math.max(1.25, borderWidth);
      break;
    case "elevated":
    default:
      backgroundColor = theme.surfaceContainer;
      break;
  }

  const isAndroid = Platform.OS === "android";
  let elevation = themeMetrics.elevationPx;
  let shadowOpacity = theme.isDark ? 0.24 : 0.08;
  let shadowColor = "#000000";
  let shadowRadius = 4;

  switch (themeConfig.cardShadowIntensity) {
    case "none":
      elevation = 0;
      shadowOpacity = 0;
      shadowRadius = 0;
      break;
    case "subtle":
      elevation = themeConfig.surfaceStyle === "flat" ? 0 : Math.max(1, elevation);
      shadowOpacity = theme.isDark ? 0.18 : 0.06;
      shadowRadius = 3;
      break;
    case "medium":
      elevation = isAndroid ? 2 : 4;
      shadowOpacity = theme.isDark ? 0.28 : 0.12;
      shadowRadius = 6;
      break;
    case "strong":
      elevation = isAndroid ? 3 : 8;
      shadowOpacity = theme.isDark ? 0.42 : 0.2;
      shadowRadius = 10;
      break;
    case "glow":
      if (isAndroid) {
        elevation = 2;
        shadowColor = "#000000";
        shadowOpacity = 0;
        shadowRadius = 0;
      } else {
        elevation = 5;
        shadowOpacity = theme.isDark ? 0.34 : 0.14;
        shadowColor = "#000000";
        shadowRadius = 8;
      }
      break;
    case "crisp-3d":
      elevation = isAndroid ? 3 : 5;
      shadowOpacity = theme.isDark ? 0.4 : 0.18;
      shadowRadius = 2;
      break;
  }

  const isFlatCraftSurface =
    themeConfig.surfaceStyle === "glass" ||
    themeConfig.surfaceStyle === "paper-ink" ||
    themeConfig.surfaceStyle === "neo-brutal" ||
    themeConfig.surfaceStyle === "inset-tray" ||
    themeConfig.surfaceStyle === "swiss-ledger" ||
    themeConfig.surfaceStyle === "riso-overprint" ||
    themeConfig.surfaceStyle === "braun-chassis" ||
    themeConfig.surfaceStyle === "avionics-panel";
  const clampedAndroidElevation = isAndroid ? (isFlatCraftSurface ? 0 : Math.min(3, Math.max(0, elevation))) : 0;

  const cardStyle: ThemedCardStyle = {
    borderRadius,
    borderWidth,
    borderColor,
    backgroundColor,
    elevation: clampedAndroidElevation,
    shadowColor: isAndroid ? "#000000" : shadowColor,
    shadowOpacity: isAndroid ? 0 : shadowOpacity,
    shadowRadius: isAndroid ? 0 : shadowRadius,
    shadowOffset: {
      width: 0,
      height: !isAndroid && elevation > 0 ? Math.min(4, Math.ceil(elevation / 2)) : 0,
    },
  };

  if (themeConfig.surfaceStyle === "neo-brutal") {
    cardStyle.borderBottomWidth = Math.max(4, borderWidth + 2);
    cardStyle.borderRightWidth = Math.max(3, borderWidth + 1);
  } else if (themeConfig.surfaceStyle === "inset-tray") {
    cardStyle.borderTopWidth = Math.max(2, borderWidth + 1);
  } else if (themeConfig.surfaceStyle === "paper-ink") {
    cardStyle.borderBottomWidth = Math.max(2, borderWidth + 0.75);
  } else if (themeConfig.surfaceStyle === "braun-chassis") {
    cardStyle.borderBottomWidth = Math.max(2.5, borderWidth + 1);
    cardStyle.borderBottomColor = theme.outline;
  } else if (themeConfig.surfaceStyle === "swiss-ledger") {
    cardStyle.borderTopWidth = Math.max(2.5, borderWidth + 1);
    cardStyle.borderTopColor = theme.textPrimary;
  } else if (themeConfig.surfaceStyle === "riso-overprint") {
    cardStyle.borderBottomWidth = Math.max(3, borderWidth + 1);
    cardStyle.borderRightWidth = Math.max(3, borderWidth + 1);
    cardStyle.borderBottomColor = theme.gold;
    cardStyle.borderRightColor = theme.gold;
  } else if (themeConfig.surfaceStyle === "horology-bezel") {
    cardStyle.borderTopWidth = Math.max(2, borderWidth + 0.5);
    cardStyle.borderTopColor = theme.gold;
  } else if (themeConfig.surfaceStyle === "avionics-panel") {
    cardStyle.borderTopWidth = Math.max(2, borderWidth + 0.5);
    cardStyle.borderTopColor = theme.gold;
    cardStyle.borderBottomWidth = Math.max(2, borderWidth + 0.5);
  } else if (themeConfig.surfaceStyle === "ceramic-glaze") {
    cardStyle.borderBottomWidth = Math.max(2.25, borderWidth + 1);
    cardStyle.borderBottomColor = hexToRgba(theme.outline, 0.7);
  }

  switch (themeConfig.cardAccentStyle) {
    case "left-bar":
      cardStyle.borderLeftWidth = 4;
      cardStyle.borderLeftColor = theme.gold;
      break;
    case "top-bar":
      cardStyle.borderTopWidth = 3;
      cardStyle.borderTopColor = theme.gold;
      break;
    case "bottom-bar":
      cardStyle.borderBottomWidth = 3;
      cardStyle.borderBottomColor = theme.gold;
      break;
    case "tinted-border":
      cardStyle.borderColor = theme.gold;
      cardStyle.borderWidth = Math.max(1.5, borderWidth);
      if (cardStyle.backgroundColor && cardStyle.backgroundColor !== "transparent" && isValidHexColor(String(cardStyle.backgroundColor))) {
        cardStyle.backgroundColor = mixHex(String(cardStyle.backgroundColor), theme.gold, theme.isDark ? 0.08 : 0.06);
      }
      break;
    case "glow-edge":
      if (isAndroid) {
        cardStyle.borderColor = theme.gold;
        cardStyle.borderWidth = Math.max(1.5, borderWidth);
        cardStyle.shadowColor = "#000000";
        cardStyle.elevation = Math.min(3, Math.max(2, clampedAndroidElevation));
      } else {
        cardStyle.borderColor = theme.goldLight;
        cardStyle.borderWidth = Math.max(1.5, borderWidth);
        cardStyle.shadowColor = theme.gold;
        cardStyle.shadowOpacity = 0.38;
        cardStyle.shadowRadius = 10;
      }
      break;
    case "corner-frame":
      cardStyle.borderLeftWidth = 3.5;
      cardStyle.borderTopWidth = 3.5;
      cardStyle.borderLeftColor = theme.gold;
      cardStyle.borderTopColor = theme.gold;
      break;
    case "double-rule":
      cardStyle.borderTopWidth = 2.5;
      cardStyle.borderTopColor = theme.gold;
      cardStyle.borderBottomWidth = 1.25;
      cardStyle.borderBottomColor = theme.outline;
      break;
    case "offset-edge": {
      const edgeColor =
        themeConfig.surfaceStyle === "neo-brutal" && !theme.isDark
          ? theme.textPrimary
          : theme.outline;
      cardStyle.borderBottomWidth = 3;
      cardStyle.borderRightWidth = 2;
      cardStyle.borderBottomColor = edgeColor;
      cardStyle.borderRightColor = edgeColor;
      break;
    }
    case "ticket-stub":
      cardStyle.borderStyle = "dashed";
      cardStyle.borderRightWidth = 3;
      cardStyle.borderRightColor = theme.gold;
      break;
    case "rivet-bezel":
      cardStyle.borderTopWidth = 2.5;
      cardStyle.borderBottomWidth = 2.5;
      cardStyle.borderTopColor = theme.outline;
      cardStyle.borderBottomColor = theme.isDark ? "#000000" : theme.outline;
      break;
    case "hanko-corner":
      cardStyle.borderTopWidth = 2;
      cardStyle.borderRightWidth = 3.5;
      cardStyle.borderTopColor = theme.gold;
      cardStyle.borderRightColor = theme.gold;
      break;
    case "split-flap":
      cardStyle.borderTopWidth = 2;
      cardStyle.borderBottomWidth = 3;
      cardStyle.borderTopColor = theme.gold;
      cardStyle.borderBottomColor = theme.isDark ? "#0A0C09" : theme.outline;
      break;
    case "plinth-slab":
      cardStyle.borderBottomWidth = 4;
      cardStyle.borderRightWidth = 3.5;
      cardStyle.borderBottomColor = theme.textPrimary;
      cardStyle.borderRightColor = theme.textPrimary;
      break;
    case "none":
    default:
      break;
  }

  cardStyle.maxWidth = "100%";
  if (Platform.OS === "android") {
    cardStyle.overflow = "hidden";
  }
  return cardStyle;
}

/**
 * Computes a nested sub-container / inner metric strip style obeying Atlas surfaceStyle
 * and the user's showNestedContainers toggle.
 */
export function getThemedSubContainerStyle(
  theme: ThemeColors,
  themeConfig: ThemeConfig,
  themeMetrics: ThemeMetrics
): ViewStyle {
  if (themeConfig.showNestedContainers === false) {
    return {
      backgroundColor: "transparent",
      borderWidth: 0,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: hexToRgba(theme.outlineVariant, 0.7),
      borderColor: "transparent",
      borderRadius: 0,
      paddingHorizontal: 0,
      elevation: 0,
    };
  }
  const radius = Math.max(0, Math.round(themeMetrics.cardRadiusPx * 0.72));
  const bw = Math.max(StyleSheet.hairlineWidth, themeMetrics.borderWidthPx);
  switch (themeConfig.surfaceStyle) {
    case "braun-chassis":
      return {
        backgroundColor: theme.isDark ? theme.surfaceContainerLowest : theme.bgSecondary,
        borderColor: theme.outline,
        borderWidth: Math.max(1, bw),
        borderTopWidth: 1.5,
        borderRadius: Math.min(4, radius),
      };
    case "swiss-ledger":
      return {
        backgroundColor: "transparent",
        borderWidth: 0,
        borderTopWidth: 1.5,
        borderBottomWidth: 1,
        borderTopColor: theme.textPrimary,
        borderBottomColor: theme.outline,
        borderRadius: 0,
      };
    case "riso-overprint":
      return {
        backgroundColor: hexToRgba(theme.gold, theme.isDark ? 0.1 : 0.07),
        borderColor: theme.gold,
        borderWidth: 1.25,
        borderStyle: "dashed",
        borderRadius: 0,
      };
    case "horology-bezel":
      return {
        backgroundColor: theme.surfaceContainerLowest,
        borderColor: hexToRgba(theme.gold, 0.55),
        borderWidth: 1,
        borderRadius: Math.min(4, radius),
      };
    case "avionics-panel":
      return {
        backgroundColor: theme.isDark ? theme.surfaceContainerLowest : theme.surfaceContainerHigh,
        borderColor: hexToRgba(theme.gold, 0.65),
        borderWidth: 1,
        borderLeftWidth: 2.5,
        borderLeftColor: theme.gold,
        borderRadius: 3,
      };
    case "ceramic-glaze":
      return {
        backgroundColor: theme.surfaceContainerLow,
        borderColor: hexToRgba(theme.outline, 0.5),
        borderWidth: 1,
        borderRadius: Math.max(10, radius),
      };
    case "neo-brutal":
      return {
        backgroundColor: theme.surfaceContainerLow,
        borderColor: theme.textPrimary,
        borderWidth: 1.5,
        borderBottomWidth: 2.5,
        borderRadius: Math.min(4, radius),
      };
    case "paper-ink":
      return {
        backgroundColor: hexToRgba(theme.surfaceContainerLow, 0.55),
        borderWidth: 0,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderTopColor: hexToRgba(theme.textPrimary, 0.22),
        borderBottomColor: hexToRgba(theme.textPrimary, 0.22),
        borderRadius: 0,
      };
    case "frameless":
    case "flat":
      return {
        backgroundColor: theme.surfaceContainerLow,
        borderColor: "transparent",
        borderWidth: 0,
        borderRadius: radius,
      };
    default:
      return {
        backgroundColor: theme.surfaceContainerHigh,
        borderColor: theme.outlineVariant,
        borderWidth: bw,
        borderRadius: radius,
      };
  }
}

/**
 * Computes a KPI / summary stat tile style obeying Atlas surfaceStyle and showStatContainers.
 */
export function getThemedStatBoxStyle(
  theme: ThemeColors,
  themeConfig: ThemeConfig,
  themeMetrics: ThemeMetrics
): ViewStyle {
  if (themeConfig.showStatContainers === false) {
    return {
      backgroundColor: "transparent",
      borderWidth: 0,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: hexToRgba(theme.outlineVariant, 0.75),
      borderColor: "transparent",
      borderRadius: 0,
      elevation: 0,
      shadowOpacity: 0,
    };
  }
  const card = getThemedCardStyle(theme, { ...themeConfig, showCardContainers: true }, themeMetrics);
  if (themeConfig.surfaceStyle === "frameless") {
    return {
      backgroundColor: theme.surfaceContainerLow,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.outlineVariant,
      borderRadius: Math.max(6, Math.round(themeMetrics.cardRadiusPx * 0.7)),
      elevation: 0,
      shadowOpacity: 0,
    };
  }
  return {
    ...card,
    borderRadius: Math.max(0, Math.round(themeMetrics.cardRadiusPx * 0.85)),
  };
}

/**
 * Computes a trailing action icon / header icon button container style obeying Atlas presets
 * and the user's showIconContainers toggle.
 */
export function getThemedActionCircleStyle(
  theme: ThemeColors,
  themeConfig: ThemeConfig,
  themeMetrics: ThemeMetrics,
  size = 30
): ViewStyle {
  const base: ViewStyle = {
    width: size,
    height: size,
    alignItems: "center",
    justifyContent: "center",
  };
  if (themeConfig.showIconContainers === false) {
    return {
      ...base,
      backgroundColor: "transparent",
      borderWidth: 0,
      borderColor: "transparent",
      borderRadius: 0,
    };
  }
  const bw = Math.max(1, themeMetrics.borderWidthPx);
  switch (themeConfig.surfaceStyle) {
    case "braun-chassis":
      return {
        ...base,
        borderRadius: 4,
        backgroundColor: theme.surfaceContainerHigh,
        borderWidth: 1,
        borderBottomWidth: 2.5,
        borderColor: theme.outline,
      };
    case "swiss-ledger":
      return {
        ...base,
        borderRadius: 0,
        backgroundColor: theme.isDark ? theme.bgCard : theme.surfaceContainerLowest,
        borderWidth: 1.25,
        borderColor: theme.textPrimary,
      };
    case "riso-overprint":
      return {
        ...base,
        borderRadius: 0,
        backgroundColor: theme.primaryContainer,
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: theme.gold,
      };
    case "horology-bezel":
      return {
        ...base,
        borderRadius: Math.round(size / 2),
        backgroundColor: theme.surfaceContainerLowest,
        borderWidth: 1.25,
        borderColor: theme.gold,
      };
    case "avionics-panel":
      return {
        ...base,
        borderRadius: 3,
        backgroundColor: theme.isDark ? theme.surfaceContainerLowest : theme.surfaceContainerHigh,
        borderWidth: 1.25,
        borderColor: theme.gold,
      };
    case "ceramic-glaze":
      return {
        ...base,
        borderRadius: Math.round(size / 2),
        backgroundColor: theme.surfaceContainerLow,
        borderWidth: 1,
        borderBottomWidth: 2,
        borderColor: hexToRgba(theme.outline, 0.7),
      };
    case "neo-brutal":
      return {
        ...base,
        borderRadius: 3,
        backgroundColor: theme.bgCard,
        borderWidth: 1.5,
        borderBottomWidth: 3,
        borderRightWidth: 2.5,
        borderColor: theme.textPrimary,
      };
    case "paper-ink":
      return {
        ...base,
        borderRadius: 2,
        backgroundColor: "transparent",
        borderWidth: 1,
        borderColor: hexToRgba(theme.textPrimary, 0.3),
      };
    case "frameless":
      return {
        ...base,
        backgroundColor: "transparent",
        borderWidth: 0,
        borderColor: "transparent",
        borderRadius: 0,
      };
    default:
      return {
        ...base,
        borderRadius: Math.round(size / 2),
        backgroundColor: theme.surfaceContainerHigh,
        borderWidth: bw,
        borderColor: theme.outlineVariant,
      };
  }
}

/**
 * Computes a chip / tag / badge container style obeying Atlas presets, pillShape,
 * and the user's showChipContainers toggle.
 */
export function getThemedChipStyle(
  theme: ThemeColors,
  themeConfig: ThemeConfig,
  themeMetrics: ThemeMetrics,
  active = false
): { container: ViewStyle; textColor: string } {
  if (themeConfig.showChipContainers === false) {
    return {
      container: {
        backgroundColor: "transparent",
        borderWidth: 0,
        borderColor: "transparent",
        borderBottomWidth: active ? 2 : 0,
        borderBottomColor: active ? theme.gold : "transparent",
        borderRadius: 0,
        paddingHorizontal: 6,
      },
      textColor: active ? theme.gold : theme.textSecondary,
    };
  }
  const onGold = getContrastInk(theme.gold);
  const pillRadius =
    themeConfig.pillShape === "square"
      ? 0
      : themeConfig.pillShape === "sharp"
      ? 4
      : themeConfig.pillShape === "subtle"
      ? 8
      : themeConfig.pillShape === "rounded"
      ? 12
      : themeConfig.pillShape === "soft"
      ? 18
      : 999;

  switch (themeConfig.surfaceStyle) {
    case "braun-chassis":
      return {
        container: {
          borderRadius: 3,
          borderWidth: 1,
          borderBottomWidth: active ? 1.5 : 3,
          borderColor: active ? theme.gold : theme.outline,
          backgroundColor: active ? theme.primaryContainer : theme.surfaceContainerHigh,
        },
        textColor: active ? theme.onPrimaryContainer : theme.textPrimary,
      };
    case "swiss-ledger":
      return {
        container: {
          borderRadius: 0,
          borderWidth: 1.5,
          borderColor: theme.textPrimary,
          backgroundColor: active ? theme.textPrimary : "transparent",
        },
        textColor: active ? theme.bgPrimary : theme.textPrimary,
      };
    case "riso-overprint":
      return {
        container: {
          borderRadius: 0,
          borderWidth: 1.5,
          borderStyle: "dashed",
          borderColor: active ? theme.gold : theme.outline,
          backgroundColor: active ? theme.primaryContainer : theme.bgCard,
        },
        textColor: active ? theme.onPrimaryContainer : theme.textPrimary,
      };
    case "horology-bezel":
      return {
        container: {
          borderRadius: Math.min(4, pillRadius),
          borderWidth: 1,
          borderColor: active ? theme.gold : hexToRgba(theme.outline, 0.7),
          backgroundColor: active ? theme.primaryContainer : theme.surfaceContainerLowest,
        },
        textColor: active ? theme.onPrimaryContainer : theme.textSecondary,
      };
    case "avionics-panel":
      return {
        container: {
          borderRadius: 3,
          borderWidth: 1.25,
          borderColor: active ? theme.gold : theme.outline,
          backgroundColor: active ? theme.gold : theme.surfaceContainerLowest,
        },
        textColor: active ? onGold : theme.textSecondary,
      };
    case "neo-brutal":
      return {
        container: {
          borderRadius: Math.min(4, pillRadius),
          borderWidth: 1.5,
          borderBottomWidth: 3,
          borderRightWidth: 2,
          borderColor: theme.textPrimary,
          backgroundColor: active ? theme.gold : theme.bgCard,
        },
        textColor: active ? onGold : theme.textPrimary,
      };
    case "paper-ink":
      return {
        container: {
          borderRadius: 2,
          borderWidth: 1,
          borderColor: active ? theme.gold : hexToRgba(theme.textPrimary, 0.25),
          backgroundColor: active ? theme.primaryContainer : "transparent",
        },
        textColor: active ? theme.onPrimaryContainer : theme.textSecondary,
      };
    default:
      return {
        container: {
          borderRadius: pillRadius,
          borderWidth: Math.max(1, themeMetrics.borderWidthPx),
          borderColor: active ? theme.gold : theme.outlineVariant,
          backgroundColor: active ? theme.primaryContainer : theme.surfaceContainer,
        },
        textColor: active ? theme.onPrimaryContainer : theme.textSecondary,
      };
  }
}

export function getThemedInputStyle(
  theme: ThemeColors,
  themeConfig: ThemeConfig,
  themeMetrics: ThemeMetrics
): ViewStyle {
  const bw = Math.max(1, themeMetrics.borderWidthPx);
  switch (themeConfig.inputStyle) {
    case "filled":
      return { backgroundColor: theme.surfaceContainerHigh, borderColor: "transparent", borderWidth: 0, borderRadius: themeMetrics.buttonRadiusPx };
    case "underlined":
      return { backgroundColor: "transparent", borderWidth: 0, borderBottomWidth: Math.max(1.5, bw), borderBottomColor: theme.outlineVariant, borderRadius: 0 };
    case "pill":
      return { backgroundColor: theme.surfaceContainerLow, borderColor: theme.outlineVariant, borderWidth: bw, borderRadius: 999 };
    case "minimal":
      return { backgroundColor: theme.surfaceContainerLow, borderColor: "transparent", borderWidth: 0, borderRadius: Math.min(10, themeMetrics.buttonRadiusPx) };
    case "accent":
      return { backgroundColor: theme.surfaceContainerLow, borderColor: theme.gold, borderWidth: Math.max(1.25, bw), borderRadius: themeMetrics.buttonRadiusPx };
    case "unboxed":
      return {
        backgroundColor: "transparent",
        borderWidth: 0,
        borderColor: "transparent",
        borderRadius: 0,
        paddingHorizontal: 2,
      };
    case "swiss-ledger":
      return {
        backgroundColor: theme.isDark ? theme.bgCard : theme.surfaceContainerLowest,
        borderWidth: 0,
        borderTopWidth: 2,
        borderBottomWidth: 1.5,
        borderTopColor: theme.textPrimary,
        borderBottomColor: theme.textPrimary,
        borderRadius: 0,
      };
    case "eink-ribbon":
      return {
        backgroundColor: theme.isDark ? theme.bgPrimary : theme.surfaceContainerLowest,
        borderWidth: 1.5,
        borderColor: theme.textPrimary,
        borderRadius: 0,
      };
    case "ceramic-basin":
      return {
        backgroundColor: theme.surfaceContainerHigh,
        borderWidth: 1,
        borderColor: theme.outlineVariant,
        borderRadius: 14,
      };
    case "avionics-scratchpad":
      return {
        backgroundColor: theme.isDark ? theme.surfaceContainerLowest : theme.surfaceContainerHigh,
        borderWidth: 1.5,
        borderColor: theme.gold,
        borderRadius: 3,
      };
    case "outlined":
    default:
      return { backgroundColor: theme.surfaceContainerLow, borderColor: theme.outlineVariant, borderWidth: bw, borderRadius: themeMetrics.buttonRadiusPx };
  }
}

export function getThemedButtonStyle(
  theme: ThemeColors,
  themeConfig: ThemeConfig,
  themeMetrics: ThemeMetrics,
  variant: "primary" | "secondary" | "ghost" = "primary"
): { container: ViewStyle; textColor: string } {
  const radius = themeMetrics.buttonRadiusPx;
  const pv = themeMetrics.buttonPaddingVPx;
  const ph = themeMetrics.buttonPaddingHPx;
  const base: ViewStyle = { borderRadius: radius, paddingVertical: pv, paddingHorizontal: ph, alignItems: "center", justifyContent: "center", maxWidth: "100%", overflow: "hidden" };
  if (variant === "ghost") {
    return { container: { ...base, backgroundColor: "transparent", borderWidth: 0 }, textColor: theme.gold };
  }
  if (variant === "secondary") {
    return {
      container: { ...base, backgroundColor: theme.secondaryContainer, borderWidth: Math.max(1, themeMetrics.borderWidthPx), borderColor: theme.kenyaGreenLight },
      textColor: theme.onSecondaryContainer,
    };
  }
  const onGold = getContrastInk(theme.gold);
  switch (themeConfig.buttonStyle) {
    case "tinted":
      return { container: { ...base, backgroundColor: theme.primaryContainer, borderWidth: 1, borderColor: hexToRgba(theme.gold, 0.35) }, textColor: theme.onPrimaryContainer };
    case "outlined":
      return { container: { ...base, backgroundColor: "transparent", borderWidth: Math.max(1.5, themeMetrics.borderWidthPx), borderColor: theme.gold }, textColor: theme.gold };
    case "elevated":
      return { container: { ...base, backgroundColor: theme.surfaceContainerHigh, borderWidth: 1, borderColor: theme.outlineVariant, elevation: Platform.OS === "android" ? 2 : 0 }, textColor: theme.gold };
    case "pill-glow":
      return {
        container: {
          ...base,
          borderRadius: 999,
          backgroundColor: theme.gold,
          borderWidth: 1.5,
          borderColor: theme.goldLight,
          shadowColor: theme.gold,
          shadowOpacity: Platform.OS === "android" ? 0 : 0.45,
          shadowRadius: Platform.OS === "android" ? 0 : 10,
          elevation: Platform.OS === "android" ? 3 : 4,
        },
        textColor: onGold,
      };
    case "keycap-press":
      return {
        container: {
          ...base,
          backgroundColor: theme.bgCard,
          borderWidth: 1.5,
          borderColor: theme.outline,
          borderBottomWidth: 4,
          borderBottomColor: theme.isDark ? "#000000" : theme.textPrimary,
        },
        textColor: theme.textPrimary,
      };
    case "flat":
      return {
        container: {
          ...base,
          backgroundColor: theme.surfaceContainerHigh,
          borderWidth: 0,
          elevation: 0,
        },
        textColor: theme.textPrimary,
      };
    case "editorial-link":
      return {
        container: {
          ...base,
          borderRadius: 0,
          backgroundColor: "transparent",
          borderWidth: 0,
          borderBottomWidth: 1.5,
          borderBottomColor: theme.gold,
        },
        textColor: theme.gold,
      };
    case "unboxed-text":
      return {
        container: {
          ...base,
          borderRadius: 0,
          backgroundColor: "transparent",
          borderWidth: 0,
          borderColor: "transparent",
          elevation: 0,
          shadowOpacity: 0,
          paddingHorizontal: 4,
        },
        textColor: theme.gold,
      };
    case "braun-keycap":
      return {
        container: {
          ...base,
          borderRadius: 3,
          backgroundColor: theme.surfaceContainerHigh,
          borderWidth: 1,
          borderColor: theme.outline,
          borderBottomWidth: 4,
          borderBottomColor: theme.gold,
        },
        textColor: theme.textPrimary,
      };
    case "swiss-split":
      return {
        container: {
          ...base,
          borderRadius: 0,
          backgroundColor: theme.textPrimary,
          borderWidth: 1.5,
          borderColor: theme.textPrimary,
          borderRightWidth: 5,
          borderRightColor: theme.gold,
        },
        textColor: theme.bgPrimary,
      };
    case "riso-stamp":
      return {
        container: {
          ...base,
          borderRadius: 0,
          backgroundColor: theme.primaryContainer,
          borderWidth: 2,
          borderStyle: "dashed",
          borderColor: theme.gold,
          borderBottomWidth: 3.5,
          borderRightWidth: 3.5,
        },
        textColor: theme.onPrimaryContainer,
      };
    case "washi-seal":
      return {
        container: {
          ...base,
          borderRadius: 2,
          backgroundColor: theme.bgCard,
          borderWidth: 1.5,
          borderColor: theme.gold,
        },
        textColor: theme.gold,
      };
    case "avionics-guard":
      return {
        container: {
          ...base,
          borderRadius: 3,
          backgroundColor: theme.gold,
          borderWidth: 2,
          borderColor: theme.textPrimary,
          borderTopWidth: 3,
          borderBottomWidth: 3,
        },
        textColor: onGold,
      };
    case "filled":
    default:
      return { container: { ...base, backgroundColor: theme.gold, borderWidth: 0 }, textColor: onGold };
  }
}

export function getThemedIconBadgeStyle(
  theme: ThemeColors,
  themeConfig: ThemeConfig,
  accentColor?: string,
  baseSize = 36
): { container: ViewStyle; iconColor: string } {
  const accent = accentColor || theme.gold;
  const rawIconScale = Number.isFinite(themeConfig.iconScale) ? themeConfig.iconScale : 1.0;
  const size = Math.round(baseSize * Math.max(0.82, Math.min(1.25, rawIconScale)));
  const common: ViewStyle = { width: size, height: size, alignItems: "center", justifyContent: "center" };
  switch (themeConfig.iconBadgeStyle) {
    case "recessed-well":
    case "soft-square":
    case "monochrome-ink":
      return {
        container: {
          ...common,
          borderRadius: Math.round(size * 0.26),
          backgroundColor: theme.surfaceContainerLowest,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.outlineVariant,
          borderTopWidth: 1.5,
          borderTopColor: theme.isDark ? "rgba(0, 0, 0, 0.52)" : hexToRgba(theme.outline, 0.36),
          elevation: 0,
        },
        iconColor: accent,
      };
    case "postage-stamp":
      return {
        container: {
          ...common,
          borderRadius: 4,
          backgroundColor: theme.surfaceContainerLow,
          borderWidth: 1,
          borderStyle: "dashed",
          borderColor: theme.outline,
          elevation: 0,
        },
        iconColor: accent,
      };
    case "split-disc":
    case "filled":
    case "duotone-wash":
      return {
        container: {
          ...common,
          borderRadius: Math.round(size / 2),
          backgroundColor: hexToRgba(accent, 0.14),
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: hexToRgba(accent, 0.32),
          elevation: 0,
        },
        iconColor: accent,
      };
    case "monogram-frame":
    case "outline":
      return {
        container: {
          ...common,
          borderRadius: 4,
          backgroundColor: "transparent",
          borderWidth: 1.25,
          borderColor: theme.outline,
          elevation: 0,
        },
        iconColor: accent,
      };
    case "ceramic-tile":
    case "keycap":
      return {
        container: {
          ...common,
          borderRadius: Math.round(size * 0.24),
          backgroundColor: theme.bgCard,
          borderWidth: 1,
          borderColor: theme.outlineVariant,
          borderBottomWidth: 2.5,
          borderBottomColor: theme.isDark ? "#000000" : theme.outline,
          elevation: 0,
        },
        iconColor: accent,
      };
    case "tilted-lozenge":
      return {
        container: {
          ...common,
          borderRadius: Math.round(size * 0.24),
          backgroundColor: hexToRgba(accent, 0.15),
          borderWidth: 1,
          borderColor: hexToRgba(accent, 0.36),
          elevation: 0,
        },
        iconColor: accent,
      };
    case "ink-seal":
    case "accent-solid":
      return {
        container: {
          ...common,
          borderRadius: Math.round(size / 2),
          backgroundColor: accent,
          elevation: 0,
        },
        iconColor: getContrastInk(accent),
      };
    case "bare-glyph":
    case "minimal":
      return {
        container: { ...common, borderRadius: 0, backgroundColor: "transparent", elevation: 0 },
        iconColor: accent,
      };
    case "hidden":
      return {
        container: {
          width: 0,
          height: 0,
          opacity: 0,
          overflow: "hidden",
          elevation: 0,
        },
        iconColor: "transparent",
      };
    case "soft-circle":
    case "hairline-ring":
    default:
      return {
        container: {
          ...common,
          borderRadius: Math.round(size / 2),
          backgroundColor: hexToRgba(accent, 0.14),
          elevation: 0,
        },
        iconColor: accent,
      };
  }
}

export function getThemedHeadingStyle(
  themeConfig: ThemeConfig,
  resolvedFonts: { heading: string; body: string; bold: string },
  baseSize = 16
): TextStyle {
  const scaled = Math.round(baseSize * (themeConfig.fontScale || 1) * 10) / 10;
  return {
    fontFamily: resolvedFonts.heading,
    fontSize: scaled,
    lineHeight: Math.round(scaled * 1.3 * (themeConfig.lineHeightScale || 1)),
    letterSpacing: themeConfig.letterSpacingOffset || 0,
    textTransform: themeConfig.headingTransform || "none",
    includeFontPadding: false,
  };
}

export function getThemedNumericStyle(
  themeConfig: ThemeConfig,
  resolvedFonts: { heading: string; body: string; bold: string }
): TextStyle {
  if (themeConfig.numericStyle === "tabular-mono") {
    return { fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace", fontVariant: ["tabular-nums"], includeFontPadding: false };
  }
  return { fontFamily: resolvedFonts.bold, fontVariant: ["tabular-nums"], includeFontPadding: false };
}

export const ThemedDivider = React.memo(function ThemedDivider({
  style,
  themeOverride,
  configOverride,
}: {
  style?: StyleProp<ViewStyle>;
  themeOverride?: ThemeColors;
  configOverride?: ThemeConfig;
}) {
  const ctx = useTheme();
  const theme = themeOverride ?? ctx.theme;
  const themeConfig = configOverride ?? ctx.themeConfig;
  const mode = themeConfig.dividerStyle || "hairline";
  if (mode === "none") return null;
  if (mode === "dashed-soft" || themeConfig.surfaceStyle === "riso-overprint") {
    return <View style={[{ width: "100%", borderBottomWidth: 1, borderStyle: "dashed", borderColor: themeConfig.surfaceStyle === "riso-overprint" ? theme.gold : theme.outlineVariant, marginVertical: 8, opacity: 0.78 }, style]} />;
  }
  if (mode === "accent-fade" || themeConfig.surfaceStyle === "horology-bezel" || themeConfig.surfaceStyle === "avionics-panel") {
    return <View style={[{ width: "100%", height: 1.5, backgroundColor: hexToRgba(theme.gold, 0.45), borderRadius: 999, marginVertical: 8 }, style]} />;
  }
  if (themeConfig.surfaceStyle === "swiss-ledger" || themeConfig.surfaceStyle === "neo-brutal") {
    return <View style={[{ width: "100%", height: 1.5, backgroundColor: theme.textPrimary, marginVertical: 8, opacity: 0.7 }, style]} />;
  }
  return <View style={[{ width: "100%", height: StyleSheet.hairlineWidth, backgroundColor: theme.outlineVariant, marginVertical: 8 }, style]} />;
});

const SEGMENTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export const ThemedProgressBar = React.memo(function ThemedProgressBar({
  progress,
  color,
  height,
  style,
  themeOverride,
  configOverride,
}: {
  progress: number;
  color?: string;
  height?: number;
  style?: StyleProp<ViewStyle>;
  themeOverride?: ThemeColors;
  configOverride?: ThemeConfig;
}) {
  const ctx = useTheme();
  const theme = themeOverride ?? ctx.theme;
  const themeConfig = configOverride ?? ctx.themeConfig;
  const pct = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const fill = color || theme.gold;
  const barStyle =
    themeConfig.progressBarStyle === "rounded" &&
    (themeConfig.surfaceStyle === "braun-chassis" || themeConfig.surfaceStyle === "avionics-panel")
      ? "segmented"
      : themeConfig.progressBarStyle === "rounded" &&
        (themeConfig.surfaceStyle === "swiss-ledger" || themeConfig.surfaceStyle === "neo-brutal" || themeConfig.surfaceStyle === "riso-overprint" || themeConfig.surfaceStyle === "paper-ink")
      ? "sharp"
      : themeConfig.progressBarStyle || "rounded";
  const barH = height ?? (barStyle === "thin-line" ? 3 : barStyle === "segmented" ? 7 : 6);
  if (barStyle === "segmented") {
    const filledCount = Math.round(pct * SEGMENTS.length);
    return (
      <View style={[{ flexDirection: "row", gap: 3, width: "100%", height: barH }, style]}>
        {SEGMENTS.map((idx) => (
          <View key={`seg-${idx}`} style={{ flex: 1, height: "100%", borderRadius: themeConfig.surfaceStyle === "braun-chassis" || themeConfig.surfaceStyle === "avionics-panel" ? 1 : 2, backgroundColor: idx < filledCount ? fill : theme.surfaceContainerHighest }} />
        ))}
      </View>
    );
  }
  const radius = barStyle === "sharp" ? 0 : 999;
  return (
    <View style={[{ width: "100%", height: barH, borderRadius: radius, backgroundColor: theme.surfaceContainerHighest, overflow: "hidden" }, style]}>
      <View style={{ width: `${Math.round(pct * 100)}%`, height: "100%", borderRadius: radius, backgroundColor: fill }} />
    </View>
  );
});

/**
 * Kenyan Flag Stripe Component
 * Subtle 3px bar: Black · White · Red · White · Green (toggleable in Settings)
 */
export const KenyaStripe = React.memo(function KenyaStripe({
  themeOverride: _themeOverride,
  configOverride,
}: {
  themeOverride?: ThemeColors;
  configOverride?: ThemeConfig;
} = {}) {
  const ctx = useTheme();
  const themeConfig = configOverride ?? ctx.themeConfig;
  if (!themeConfig.showKenyaStripe || themeConfig.stripeThickness === "hidden") return null;
  const mult =
    themeConfig.stripeThickness === "hairline" ? 0.6 :
    themeConfig.stripeThickness === "medium" ? 1.4 :
    themeConfig.stripeThickness === "thick" ? 2.0 :
    themeConfig.stripeThickness === "bold" ? 2.8 : 1.0;
  return (
    <View style={stripeStyles.container} accessible={false}>
      <View style={[stripeStyles.band, { backgroundColor: "#000000", height: 1.5 * mult }]} />
      <View style={[stripeStyles.band, { backgroundColor: "#FAF7F2", height: 0.5 * mult }]} />
      <View style={[stripeStyles.band, { backgroundColor: "#BE2126", height: 1.5 * mult }]} />
      <View style={[stripeStyles.band, { backgroundColor: "#FAF7F2", height: 0.5 * mult }]} />
      <View style={[stripeStyles.band, { backgroundColor: "#006B3F", height: 1.5 * mult }]} />
    </View>
  );
});

/**
 * Compact, Uniform 52dp Top App Bar for Android with Settings Gear Button
 */
export const AndroidTopAppBar = React.memo(function AndroidTopAppBar({
  title,
  subtitle,
  onBack,
  showBrandLogo = false,
  rightAction,
  showThemeToggle = true,
  showSettingsButton = true,
}: {
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  showBrandLogo?: boolean;
  rightAction?: React.ReactNode;
  showThemeToggle?: boolean;
  showSettingsButton?: boolean;
}) {
  const { theme, themeKey, themeConfig, themeMetrics, resolvedFonts } = useTheme();
  const iconScale = themeMetrics?.iconScale ?? 1.0;
  const barIconSize = Math.round(18 * iconScale);
  const barBtnSize = Math.round(34 * Math.max(0.82, Math.min(1.24, iconScale)));
  const resolvedBarHeight =
    themeConfig.appBarSize && themeConfig.appBarSize !== "md"
      ? themeMetrics.appBarHeightPx
      : themeConfig.appBarStyle === "compact"
      ? 44
      : themeConfig.appBarStyle === "tall-editorial"
      ? 64
      : themeMetrics.appBarHeightPx;
  const router = useRouter();
  const showGear = showThemeToggle && showSettingsButton;
  const isCentered = themeConfig.headerAlignment === "center";

  const barKey = `${theme.surfaceContainerLow}-${theme.primaryContainer}-${themeConfig.appBarStyle}-${themeConfig.surfaceStyle}-${themeConfig.headerAlignment}-${themeConfig.appBarSize}-${themeConfig.iconBadgeStyle}-${themeConfig.iconPack}-${iconScale}-${themeConfig.showOfflinePill !== false ? "1" : "0"}-${themeConfig.showIconContainers !== false ? "1" : "0"}`;
  const actionBtnStyle = getThemedActionCircleStyle(theme, themeConfig, themeMetrics, barBtnSize);
  const backIconName =
    themeConfig.iconPack === "sharp"
      ? "arrow-back-sharp"
      : themeConfig.iconPack === "outline"
      ? "arrow-back-outline"
      : "arrow-back";
  const settingsIconName =
    themeConfig.iconPack === "sharp"
      ? "settings-sharp"
      : themeConfig.iconPack === "filled"
      ? "settings"
      : "settings-outline";

  return (
    <View
      key={barKey}
      style={[
        appBarStyles.container,
        {
          backgroundColor:
            themeConfig.appBarStyle === "accent-tinted"
              ? mixHex(theme.surfaceContainerLow, theme.gold, theme.isDark ? 0.08 : 0.06)
              : theme.surfaceContainerLow,
          borderBottomColor: theme.outlineVariant,
          borderBottomWidth:
            themeConfig.appBarStyle === "borderless" ? 0 : StyleSheet.hairlineWidth,
          minHeight: resolvedBarHeight,
          elevation:
            Platform.OS === "android"
              ? themeConfig.appBarStyle === "accent-tinted" || themeConfig.appBarStyle === "borderless"
                ? 0
                : 1
              : 0,
        },
        themeConfig.appBarStyle === "floating" && {
          marginHorizontal: 10,
          marginTop: 6,
          marginBottom: 6,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: theme.outlineVariant,
        },
        themeConfig.appBarStyle === "braun-tuner" && {
          backgroundColor: theme.surfaceContainer,
          borderBottomWidth: 2.5,
          borderBottomColor: theme.gold,
        },
        themeConfig.appBarStyle === "swiss-masthead" && {
          backgroundColor: theme.isDark ? theme.bgPrimary : theme.surfaceContainerLowest,
          borderTopWidth: 3,
          borderTopColor: theme.textPrimary,
          borderBottomWidth: 1.5,
          borderBottomColor: theme.textPrimary,
        },
        themeConfig.appBarStyle === "eink-runninghead" && {
          backgroundColor: theme.bgPrimary,
          borderBottomWidth: 2,
          borderBottomColor: theme.textPrimary,
        },
        themeConfig.appBarStyle === "avionics-strip" && {
          backgroundColor: theme.bgSecondary,
          borderBottomWidth: 2,
          borderBottomColor: theme.gold,
        },
      ]}
    >
      <View style={[appBarStyles.leftRow, isCentered && { marginRight: 0 }]}>
        {onBack ? (
          <Pressable
            onPress={() => {
              triggerHaptic(8);
              onBack();
            }}
            accessibilityRole="button"
            accessibilityLabel="Navigate back"
            android_ripple={androidRipple(theme.rippleColor, false)}
            style={pressableStyle()}
            hitSlop={8}
          >
            <View style={[appBarStyles.iconBtn, actionBtnStyle]}>
              <Ionicons name={backIconName as any} size={barIconSize} color={theme.textPrimary} />
            </View>
          </Pressable>
        ) : isCentered && (showGear || rightAction) ? (
          <View style={{ width: barBtnSize, height: barBtnSize }} accessible={false} />
        ) : null}

        {showBrandLogo && !title ? (
          <View style={isCentered ? { flex: 1, alignItems: "center" } : undefined}>
            <BrandLogo size="sm" />
          </View>
        ) : (
          <View style={[appBarStyles.titleGroup, isCentered && { justifyContent: "center" }]}>
            {showBrandLogo && <BrandLogo size="sm" showText={false} />}
            <View
              style={{
                flex: isCentered ? 0 : 1,
                flexShrink: 1,
                minWidth: 0,
                justifyContent: "center",
                alignItems: isCentered ? "center" : "flex-start",
              }}
            >
              {title && (
                <Text
                  style={[
                    appBarStyles.title,
                    {
                      color: theme.textPrimary,
                      fontFamily: resolvedFonts.heading,
                      fontSize: Math.round(16 * Math.max(0.85, Math.min(1.22, themeMetrics.fontScale))),
                      letterSpacing: themeConfig.letterSpacingOffset || -0.2,
                      textTransform: themeConfig.headingTransform || "none",
                    },
                    isCentered && { textAlign: "center" },
                  ]}
                  numberOfLines={1}
                  accessibilityRole="header"
                >
                  {title}
                </Text>
              )}
              {subtitle && (
                <Text
                  style={[
                    appBarStyles.subtitle,
                    { color: theme.textSecondary, fontFamily: resolvedFonts.body },
                    isCentered && { textAlign: "center" },
                  ]}
                  numberOfLines={1}
                >
                  {subtitle}
                </Text>
              )}
            </View>
          </View>
        )}
      </View>

      <View style={appBarStyles.actionsRow}>
        {rightAction}
        {showGear && (
          <Pressable
            testID="settings-button"
            onPress={() => {
              triggerHaptic(8);
              router.push("/settings" as any);
            }}
            accessibilityRole="button"
            accessibilityLabel="Open settings and theme studio"
            android_ripple={androidRipple(theme.rippleColor, false)}
            style={pressableStyle()}
            hitSlop={8}
          >
            <View style={[appBarStyles.iconBtn, actionBtnStyle]}>
              <Ionicons
                name={settingsIconName as any}
                size={barIconSize}
                color={theme.gold}
              />
            </View>
          </Pressable>
        )}
      </View>
    </View>
  );
});

const stripeStyles = StyleSheet.create({
  container: {
    width: "100%",
    overflow: "hidden",
  },
  band: {
    width: "100%",
  },
});

const appBarStyles = StyleSheet.create({
  container: {
    minHeight: 52,
    paddingVertical: 6,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    elevation: Platform.OS === "android" ? 1 : 0,
  },
  leftRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginRight: 8,
  },
  titleGroup: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontFamily: "Outfit_700Bold",
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: -0.2,
    includeFontPadding: false,
  },
  subtitle: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    lineHeight: 16,
    marginTop: 1,
    includeFontPadding: false,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 0,
    gap: 6,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
});
