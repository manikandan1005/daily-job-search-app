import { colors } from './colors';
import { typography } from './typography';
import { spacing, radii, shadows } from './spacing';
import { theme } from 'antd';

export const ThemeTokens = {
  colors,
  typography,
  spacing,
  radii,
  shadows,
};

// Generate Ant Design theme tokens dynamically for Light and Dark modes
export const getAntdThemeConfig = (isDark: boolean) => {
  const activeColors = isDark ? colors.dark : colors.light;
  
  return {
    algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: activeColors.primary,
      colorSuccess: activeColors.success,
      colorWarning: activeColors.warning,
      colorError: activeColors.error,
      colorBgBase: activeColors.background,
      colorBgContainer: activeColors.surface,
      colorTextBase: activeColors.textPrimary,
      colorTextDescription: activeColors.textSecondary,
      colorBorder: activeColors.border,
      borderRadius: 8,
    },
    components: {
      Card: {
        colorBgContainer: activeColors.surface,
        colorBorderSecondary: activeColors.border,
      },
      Input: {
        colorBgContainer: activeColors.surface,
        colorBorder: activeColors.border,
        colorTextPlaceholder: isDark ? '#64748b' : '#94a3b8',
      },
      Button: {
        borderRadius: 6,
      },
    },
  };
};
