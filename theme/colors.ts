import { THEME_COLORS } from "@/constants";

export const colors = {
  light: THEME_COLORS.light,
  dark: THEME_COLORS.dark,
};

export type ThemeColors = typeof colors.light | typeof colors.dark;
