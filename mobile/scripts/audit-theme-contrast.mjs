#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const mobileRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const enginePath = path.join(mobileRoot, "src/lib/theme-engine.ts");
const themePath = path.join(mobileRoot, "src/theme.tsx");
const engineSource = fs.readFileSync(enginePath, "utf8");
const themeSource = fs.readFileSync(themePath, "utf8");
const transpiledEngine = ts.transpileModule(engineSource, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
}).outputText;
const engineExports = {};
new Function("exports", transpiledEngine)(engineExports);

function readThemeColorObject(name) {
  const sourceFile = ts.createSourceFile(
    themePath,
    themeSource,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  );
  for (const statement of sourceFile.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    const declaration = statement.declarationList.declarations.find(
      (item) => ts.isIdentifier(item.name) && item.name.text === name
    );
    if (declaration?.initializer) {
      return vm.runInNewContext(`(${declaration.initializer.getText(sourceFile)})`);
    }
  }
  throw new Error(`Could not find ${name} in ${path.relative(mobileRoot, themePath)}`);
}

const darkColors = readThemeColorObject("darkColors");
const lightColors = readThemeColorObject("lightColors");

function parseColor(color, underlay) {
  const hex = typeof color === "string" ? color.trim() : "";
  const hexMatch = hex.match(/^#([\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i);
  const rgbaMatch = hex.match(/^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*(?:,\s*(\d+(?:\.\d+)?))?\s*\)$/i);
  let foreground;
  let alpha = 1;
  if (hexMatch) {
    const clean = hexMatch[1].length === 3
      ? hexMatch[1].split("").map((channel) => channel + channel).join("")
      : hexMatch[1];
    foreground = [0, 2, 4].map((index) => parseInt(clean.slice(index, index + 2), 16));
    if (clean.length === 8) alpha = parseInt(clean.slice(6, 8), 16) / 255;
  } else if (rgbaMatch) {
    foreground = [Number(rgbaMatch[1]), Number(rgbaMatch[2]), Number(rgbaMatch[3])];
    alpha = rgbaMatch[4] === undefined ? 1 : Math.max(0, Math.min(1, Number(rgbaMatch[4])));
  } else {
    throw new Error(`Unsupported color: ${color}`);
  }
  if (alpha < 1) {
    const base = parseColor(underlay || "#FFFFFF");
    return foreground.map((channel, index) => channel * alpha + base[index] * (1 - alpha));
  }
  return foreground;
}

function luminance(color) {
  const [r, g, b] = parseColor(color).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(foreground, background) {
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function composite(overlay, background) {
  const [r, g, b] = parseColor(overlay, background);
  return `#${[r, g, b].map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;
}

const failures = [];
let pairsChecked = 0;
let minimumTextContrast = Infinity;
let minimumGraphicContrast = Infinity;
function assertContrast(label, foreground, background, minimum = 4.5) {
  const measured = ratio(foreground, background);
  pairsChecked += 1;
  if (minimum < 4.5) {
    minimumGraphicContrast = Math.min(minimumGraphicContrast, measured);
  } else {
    minimumTextContrast = Math.min(minimumTextContrast, measured);
  }
  if (measured + 0.001 < minimum) {
    failures.push(`${label}: ${measured.toFixed(2)}:1 (needs ${minimum}:1)`);
  }
}

const {
  THEME_PRESETS,
  DEFAULT_THEME_CONFIG,
  resolveThemeColors,
  getAccessibleTextColor,
  getContrastInk,
} = engineExports;
const baseBackdrops = (theme) => [
  theme.bgPrimary,
  theme.bgSecondary,
  theme.bgCard,
  theme.bgCardHover,
  theme.bgElevated,
  theme.surfaceContainerLowest,
  theme.surfaceContainerLow,
  theme.surfaceContainer,
  theme.surfaceContainerHigh,
  theme.surfaceContainerHighest,
];
const containerBackdrops = (theme) => {
  const base = baseBackdrops(theme);
  const glass = theme.bgGlass ? base.map((background) => composite(theme.bgGlass, background)) : [];
  return [...base, ...glass];
};

const configVariants = [
  { name: "base", config: {} },
  {
    name: "container-free surfaces",
    config: {
      surfaceStyle: "frameless",
      pillBarLayout: "manila-folders",
      showCardContainers: false,
      showNestedContainers: false,
      showStatContainers: false,
      showIconContainers: false,
      showChipContainers: false,
    },
  },
  { name: "high contrast borders", config: { highContrastBorders: true } },
  { name: "OLED black", config: { oledBlack: true } },
  { name: "muted accents", config: { accentIntensity: "muted" } },
  { name: "vivid accents", config: { accentIntensity: "vivid" } },
  { name: "warm reading tint", config: { readingTint: "warm-paper" } },
  { name: "sepia reading tint", config: { readingTint: "soft-sepia" } },
  { name: "cool reading tint", config: { readingTint: "cool-blue" } },
  { name: "deuteranopia", config: { colorBlindMode: "deuteranopia" } },
  { name: "protanopia", config: { colorBlindMode: "protanopia" } },
  { name: "tritanopia", config: { colorBlindMode: "tritanopia" } },
  {
    name: "custom accents",
    config: {
      customColors: {
        primaryAccent: "#D522C7",
        secondaryAccent: "#12A887",
        tertiaryAccent: "#168BC7",
        dangerAccent: "#E33A48",
      },
    },
  },
  {
    name: "custom surfaces",
    configForMode: (isDark) => ({
      customColors: {
        primaryAccent: "#C88716",
        bgPrimary: isDark ? "#101820" : "#FAF7F2",
        surfaceCard: isDark ? "#18232C" : "#FFFFFF",
        textPrimary: isDark ? "#F5F4EE" : "#20160F",
        borderColor: isDark ? "#667786" : "#766A5D",
      },
    }),
  },
];

for (const preset of THEME_PRESETS) {
  for (const mode of ["light", "dark"]) {
    const isDark = mode === "dark";
    for (const variant of configVariants) {
      const variantConfig = variant.configForMode ? variant.configForMode(isDark) : variant.config;
      const config = { ...DEFAULT_THEME_CONFIG, presetId: preset.id, mode, ...variantConfig };
      const theme = resolveThemeColors(darkColors, lightColors, config, isDark);
      const label = `${preset.id} (${mode}, ${variant.name})`;
      const textSurfaces = [
        ...baseBackdrops(theme),
        ...containerBackdrops(theme).filter((background) => !baseBackdrops(theme).includes(background)),
        ...[theme.primaryContainer, theme.secondaryContainer].flatMap((container) =>
          containerBackdrops(theme).map((background) => composite(container, background))
        ),
      ];

      assertContrast(`${label} active Manila-folder label`, theme.textPrimary, theme.bgCard);
      assertContrast(`${label} container-free active dropdown label`, theme.textPrimary, theme.bgPrimary);
      for (const token of ["textPrimary", "textSecondary", "textMuted"]) {
        for (const background of textSurfaces) {
          assertContrast(`${label} ${token} on ${background}`, theme[token], background);
        }
      }
      for (const token of [
        "gold",
        "goldLight",
        "kenyaRed",
        "kenyaRedLight",
        "kenyaGreen",
        "kenyaGreenLight",
        "sky",
        "skyLight",
        "earth",
        "earthLight",
        "warningAmber",
        "lockedText",
        "lockedBadgeText",
      ]) {
        for (const background of textSurfaces) {
          assertContrast(`${label} ${token} on ${background}`, theme[token], background);
        }
      }
      for (const token of ["border", "borderLight", "borderAccent", "outline", "outlineVariant"]) {
        for (const background of textSurfaces) {
          assertContrast(`${label} ${token} on ${background}`, theme[token], background, 3);
        }
      }
      for (const [token, container] of [
        ["onPrimaryContainer", theme.primaryContainer],
        ["onSecondaryContainer", theme.secondaryContainer],
      ]) {
        for (const background of containerBackdrops(theme)) {
          assertContrast(
            `${label} ${token}`,
            theme[token],
            composite(container, background)
          );
        }
      }

        const correctedAccentCases = [
        ["gold label", theme.gold, theme.surfaceContainer, theme.bgPrimary, 4.5],
        ["gold selected label", theme.gold, theme.primaryContainer, theme.surfaceContainer, 4.5],
          ["active Manila-folder label", theme.textPrimary, theme.bgCard, theme.bgPrimary, 4.5],
          ["active dropdown label", theme.onPrimaryContainer, theme.primaryContainer, theme.surfaceContainer, 4.5],
        ["success label", theme.kenyaGreenLight, theme.surfaceContainerLow, theme.bgPrimary, 4.5],
        ["danger control", theme.kenyaRedLight, theme.surfaceContainerLow, theme.bgPrimary, 4.5],
        [
          "active gold-button label",
          getContrastInk(theme.gold),
          theme.gold,
          theme.bgPrimary,
          4.5,
        ],
        ["accent icon", theme.gold, theme.surfaceContainerHigh, theme.bgPrimary, 3],
        ["selected accent icon", theme.gold, theme.primaryContainer, theme.surfaceContainer, 3],
      ];
      for (const [name, foreground, background, underlay, minimum] of correctedAccentCases) {
        const corrected = getAccessibleTextColor(foreground, background, underlay, minimum);
        assertContrast(
          `${label} ${name}`,
          corrected,
          composite(background, underlay),
          minimum
        );
      }
    }
  }
}

if (failures.length > 0) {
  console.error(`Theme contrast audit failed: ${failures.length} of ${pairsChecked} pairs`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(
    `Theme contrast audit passed: ${THEME_PRESETS.length} presets × 2 modes × ${configVariants.length} variants; ` +
    `${pairsChecked} pairs; minimum text ${minimumTextContrast.toFixed(2)}:1, ` +
    `minimum non-text ${minimumGraphicContrast.toFixed(2)}:1.`
  );
}
