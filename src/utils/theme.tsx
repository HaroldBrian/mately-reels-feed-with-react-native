import { Dimensions } from "react-native";
import type { TextStyle } from "react-native";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Palette de couleurs
export const Colors = {
  background: "#0D0D0D",
  surface: "#1A1A1A",
  card: "#242424",
  primary: "#FFF61A",
  accent: "#7B2FFF",
  success: "#00C853",
  text: "#FFFFFF",
  textSecondary: "#A0A0A0",
  border: "#2A2A2A",
  overlay: "rgba(0,0,0,0.6)",
} as const;

// Échelle de tailles
export const SIZES = {
  // Espacement
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  "3xl": 32,
  "4xl": 40,

  // Tailles de police
  largeTitle: 36,
  h1: 28,
  h2: 22,
  h3: 18,
  body: 14,
  caption: 12,
  tag: 11,
  cta: 15,

  // Border radius
  radius: {
    xs: 4,
    sm: 6,
    md: 8,
    lg: 12,
    xl: 20,
    full: 9999,
  },

  // Dimensions écran
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
} as const;

// Familles de polices
export const FontFamily = {
  black: "Nunito-Black",
  extraBold: "Nunito-ExtraBold",
  bold: "Nunito-Bold",
  semiBold: "Nunito-SemiBold",
  medium: "Nunito-Medium",
  regular: "Nunito-Regular",
  light: "Nunito-Light",
  italic: "Nunito-Italic",
} as const;

// Tokens typographiques
export const Typography: Record<string, TextStyle> = {
  h1: {
    fontFamily: FontFamily.extraBold,
    fontSize: SIZES.h1,
    color: Colors.text,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  h2: {
    fontFamily: FontFamily.bold,
    fontSize: SIZES.h2,
    color: Colors.text,
  },
  h3: {
    fontFamily: FontFamily.bold,
    fontSize: SIZES.h3,
    color: Colors.text,
  },
  body: {
    fontFamily: FontFamily.regular,
    fontSize: SIZES.body,
    color: Colors.text,
  },
  caption: {
    fontFamily: FontFamily.regular,
    fontSize: SIZES.caption,
    color: Colors.textSecondary,
  },

  tag: {
    fontFamily: FontFamily.bold,
    fontSize: SIZES.tag,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  cta: {
    fontFamily: FontFamily.extraBold,
    fontSize: SIZES.cta,
    color: Colors.background,
    textTransform: "uppercase",
  },
};

export const FONTS = Typography;

const theme = { Colors, SIZES, FontFamily, Typography, FONTS };
export default theme;
