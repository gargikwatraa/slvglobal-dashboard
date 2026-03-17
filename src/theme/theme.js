import { createContext, useContext } from "react";

export const LIGHT_THEME = {
  bg: "#F5F5F7",
  surface: "#FFFFFF",
  card: "#FFFFFF",
  border: "#E5E5EA",
  accent: "#5B52E8",
  accentDim: "#5B52E810",
  accentMid: "#5B52E840",
  text: "#1C1C1E",
  textSec: "#6C6C70",
  textMuted: "#AEAEB2",
  success: "#34C759",
  warning: "#FF9500",
  danger: "#FF3B30",
  shadow: "0 1px 8px rgba(0,0,0,0.07)",
  isDark: false,
};

export const DARK_THEME = {
  bg: "#0D0D1A",
  surface: "#13131F",
  card: "#1A1A2E",
  border: "#2A2A4A",
  accent: "#6C63FF",
  accentDim: "#6C63FF14",
  accentMid: "#6C63FF44",
  text: "#F2F2F7",
  textSec: "#A0A0B8",
  textMuted: "#5A5A7A",
  success: "#30D158",
  warning: "#FFD60A",
  danger: "#FF453A",
  shadow: "0 1px 8px rgba(0,0,0,0.35)",
  isDark: true,
};

export const ThemeContext = createContext(null);

export function useTheme() {
  return useContext(ThemeContext);
}
