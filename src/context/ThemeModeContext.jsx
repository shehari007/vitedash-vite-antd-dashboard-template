import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { App as AntApp, ConfigProvider, theme as antdTheme } from 'antd';
import { useTranslation } from 'react-i18next';
import enUS from 'antd/locale/en_US';
import esES from 'antd/locale/es_ES';
import arEG from 'antd/locale/ar_EG';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import 'dayjs/locale/ar';
import { getLanguageMeta } from '@/i18n';
import {
  DEFAULT_THEME,
  FONT_FAMILY,
  SURFACES,
  ThemeModeContext,
  hexToRgba,
} from './theme-mode-context';

const MODE_KEY = 'dashboard-theme-mode';
const TOKENS_KEY = 'dashboard-theme-tokens';

const ANTD_LOCALES = { en: enUS, es: esES, ar: arEG };

const getSystemPreference = () =>
  window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

const getInitialMode = () => {
  try {
    const stored = localStorage.getItem(MODE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    /* private browsing, fall through to the OS preference */
  }
  return getSystemPreference();
};

const getInitialTokens = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(TOKENS_KEY) || 'null');
    if (stored && typeof stored === 'object') return { ...DEFAULT_THEME, ...stored };
  } catch {
    /* corrupt or unavailable, fall back to the defaults */
  }
  return DEFAULT_THEME;
};

const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/**
 * Mirrors a handful of antd tokens onto <html> as CSS custom properties.
 *
 * Inline styles cannot express :hover or :focus-within, so the few patterns
 * that need them (chat bubbles, mail rows, kanban drop targets) live in
 * index.css and read their colours from these variables. Because they are
 * written from the live token, they follow light, dark, and every change made
 * in the customizer without a second stylesheet.
 */
const ThemeCssVars = () => {
  const { token } = antdTheme.useToken();

  useLayoutEffect(() => {
    const vars = {
      '--vd-primary': token.colorPrimary,
      '--vd-primary-bg': token.colorPrimaryBg,
      '--vd-primary-bg-hover': token.colorPrimaryBgHover,
      '--vd-primary-border': token.colorPrimaryBorder,
      '--vd-bg': token.colorBgContainer,
      '--vd-bg-layout': token.colorBgLayout,
      '--vd-bg-elevated': token.colorBgElevated,
      '--vd-fill': token.colorFillQuaternary,
      '--vd-fill-hover': token.colorFillTertiary,
      '--vd-fill-strong': token.colorFillSecondary,
      '--vd-border': token.colorBorderSecondary,
      '--vd-text': token.colorText,
      '--vd-text-2': token.colorTextSecondary,
      '--vd-text-3': token.colorTextTertiary,
      '--vd-success': token.colorSuccess,
      '--vd-warning': token.colorWarning,
      '--vd-error': token.colorError,
      '--vd-radius': `${token.borderRadius}px`,
      '--vd-radius-lg': `${token.borderRadiusLG}px`,
      '--vd-shadow': token.boxShadowTertiary,
      '--vd-shadow-pop': token.boxShadowSecondary,
      '--vd-primary-text': token.colorPrimaryText,
      '--vd-primary-halo': hexToRgba(token.colorPrimary, 0.14),
      '--vd-info': token.colorInfo,
      '--vd-font-mono': token.fontFamilyCode,
    };
    const { style } = document.documentElement;
    Object.entries(vars).forEach(([name, value]) => style.setProperty(name, value));
  }, [token]);

  return null;
};

export const ThemeModeProvider = ({ children }) => {
  const { i18n } = useTranslation();
  const [mode, setMode] = useState(getInitialMode);
  const [tokens, setTokens] = useState(getInitialTokens);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);

  const language = i18n.resolvedLanguage || i18n.language || 'en';
  const direction = getLanguageMeta(language).dir;
  const { primaryColor, borderRadius, compact } = tokens;

  useEffect(() => {
    try {
      localStorage.setItem(MODE_KEY, mode);
    } catch {
      /* the choice just will not survive a reload */
    }
    // Drives the app level scrollbar colours in index.css. The dashboard's dark
    // mode is explicit state, so it cannot be keyed off prefers-color-scheme.
    document.documentElement.dataset.theme = mode;
  }, [mode]);

  useEffect(() => {
    try {
      localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
    } catch {
      /* same as above */
    }
    // The shell's own CSS (sidebar indicator, focus rings, the landing page)
    // reads the accent from a custom property, so it follows the customizer.
    document.documentElement.style.setProperty('--rail-accent', tokens.primaryColor);
    document.documentElement.style.setProperty(
      '--rail-selected-bg',
      hexToRgba(tokens.primaryColor, 0.12)
    );
  }, [tokens]);

  // <html lang> and <html dir> are what make right to left work outside React:
  // the CSS logical properties in index.css, text selection, and screen reader
  // pronunciation all read them.
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
    dayjs.locale(language === 'en' ? 'en' : language);
  }, [language, direction]);

  // CSS alone cannot stop antd's JS driven rc-motion animations (drawer slide,
  // submenu expand). The `motion` seed token is what disables those.
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return undefined;
    const onChange = (event) => setReducedMotion(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const updateTokens = useCallback((patch) => {
    setTokens((previous) => ({ ...previous, ...patch }));
  }, []);

  const contextValue = useMemo(
    () => ({
      mode,
      isDark: mode === 'dark',
      setMode,
      toggleMode: () => setMode((previous) => (previous === 'dark' ? 'light' : 'dark')),
      primaryColor,
      borderRadius,
      compact,
      direction,
      language,
      setPrimaryColor: (color) => updateTokens({ primaryColor: color }),
      setBorderRadius: (radius) => updateTokens({ borderRadius: radius }),
      setCompact: (value) => updateTokens({ compact: value }),
      setLanguage: (code) => i18n.changeLanguage(code),
      resetTheme: () => setTokens(DEFAULT_THEME),
    }),
    [mode, primaryColor, borderRadius, compact, direction, language, updateTokens, i18n]
  );

  const algorithm = useMemo(() => {
    const base = mode === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm;
    return compact ? [base, antdTheme.compactAlgorithm] : base;
  }, [mode, compact]);

  const isDark = mode === 'dark';
  const surface = SURFACES[mode];
  // A card radius that grows with the customizer's base radius but keeps a
  // step above controls, so cards read as containers and inputs as controls.
  const cardRadius = borderRadius === 0 ? 0 : borderRadius + 4;

  const themeConfig = useMemo(
    () => ({
      algorithm,
      token: {
        colorPrimary: primaryColor,
        colorInfo: primaryColor,
        colorSuccess: '#30a46c',
        colorWarning: '#f5a524',
        colorError: '#e5484d',
        colorLink: primaryColor,
        colorTextBase: surface.text,
        colorBgLayout: surface.panel,
        colorBgContainer: surface.card,
        colorBgElevated: isDark ? '#1b1e24' : '#ffffff',
        colorBorder: surface.borderStrong,
        colorBorderSecondary: surface.border,
        colorSplit: surface.border,
        borderRadius,
        fontFamily: FONT_FAMILY,
        fontFamilyCode:
          "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace",
        fontWeightStrong: 600,
        controlHeight: 34,
        motion: !reducedMotion,
        boxShadow: isDark
          ? '0 16px 40px -12px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.06)'
          : '0 16px 40px -12px rgba(16, 24, 40, 0.18), 0 2px 6px -1px rgba(16, 24, 40, 0.06)',
        boxShadowSecondary: isDark
          ? '0 16px 40px -12px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.06)'
          : '0 16px 40px -12px rgba(16, 24, 40, 0.18), 0 2px 6px -1px rgba(16, 24, 40, 0.06)',
        boxShadowTertiary: isDark
          ? '0 1px 2px 0 rgba(0, 0, 0, 0.4)'
          : '0 1px 2px 0 rgba(16, 24, 40, 0.04), 0 1px 3px 0 rgba(16, 24, 40, 0.03)',
      },
      components: {
        Layout: {
          bodyBg: surface.canvas,
          siderBg: surface.canvas,
          headerBg: 'transparent',
          headerPadding: '0 16px',
          headerHeight: 60,
          footerBg: 'transparent',
        },
        Menu: {
          /* -- Geometry. These four produce an icon centre of 40px in both
             states, see the identity in theme-mode-context.js. The fifth
             primitive is the Menu prop inlineIndent={24}. -------------- */
          itemMarginInline: 8,
          iconSize: 16,
          // Must stay >= iconSize: the collapsed rule only overrides the
          // icon's font-size, not its min-width, so a larger iconSize would
          // widen the glyph box past what the centring calc() assumes.
          collapsedIconSize: 16,
          itemHeight: 36,
          itemMarginBlock: 2,
          // Leave at 0. Any non-zero value flips antd's internal itemWidth
          // token to calc(100% + 1px), the item outgrows the rail, and the
          // collapsed centring breaks. The active marker is CSS instead.
          activeBarWidth: 0,
          activeBarBorderWidth: 0,

          itemPaddingInline: 16,
          // 8 rather than antd's 10 so a parent label lands at x=56, exactly
          // where an icon-less child label lands (8 + 2*24).
          iconMarginInlineEnd: 8,
          itemBorderRadius: 8,
          subMenuItemBorderRadius: 8,
          dropdownWidth: 216,

          /* -- Surface. The menu is see-through and sits on the canvas; the
             selected row is lifted to card colour, like a tab. ---------- */
          itemBg: 'transparent',
          subMenuItemBg: 'transparent',
          popupBg: isDark ? '#1b1e24' : '#ffffff',
          itemColor: isDark ? 'rgba(236, 238, 243, 0.66)' : 'rgba(13, 19, 33, 0.68)',
          itemHoverColor: isDark ? '#ffffff' : surface.text,
          itemHoverBg: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(13, 19, 33, 0.045)',
          itemActiveBg: isDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(13, 19, 33, 0.06)',
          itemSelectedColor: isDark ? '#ffffff' : surface.text,
          itemSelectedBg: isDark ? 'rgba(255, 255, 255, 0.075)' : '#ffffff',
          subMenuItemSelectedColor: isDark ? '#ffffff' : surface.text,
          groupTitleColor: isDark ? 'rgba(236, 238, 243, 0.4)' : 'rgba(13, 19, 33, 0.42)',
          groupTitleFontSize: 11,
        },
        Card: {
          headerFontSize: 15,
          headerHeight: 54,
          bodyPadding: 20,
          headerPadding: 20,
          borderRadiusLG: cardRadius,
        },
        Button: {
          fontWeight: 500,
          primaryShadow: 'none',
          defaultShadow: 'none',
          dangerShadow: 'none',
        },
        Table: {
          headerBg: isDark ? 'rgba(255, 255, 255, 0.025)' : '#f8f9fb',
          headerColor: isDark ? 'rgba(236, 238, 243, 0.6)' : 'rgba(13, 19, 33, 0.6)',
          headerSplitColor: 'transparent',
          headerSortActiveBg: isDark ? 'rgba(255, 255, 255, 0.04)' : '#f1f3f6',
          headerSortHoverBg: isDark ? 'rgba(255, 255, 255, 0.04)' : '#f1f3f6',
          rowHoverBg: isDark ? 'rgba(255, 255, 255, 0.025)' : '#f8f9fb',
          rowSelectedBg: hexToRgba(primaryColor, isDark ? 0.12 : 0.06),
          rowSelectedHoverBg: hexToRgba(primaryColor, isDark ? 0.16 : 0.09),
          cellPaddingBlock: 12,
          cellFontSize: 14,
        },
        Input: {
          activeShadow: `0 0 0 3px ${hexToRgba(primaryColor, 0.14)}`,
        },
        InputNumber: {
          activeShadow: `0 0 0 3px ${hexToRgba(primaryColor, 0.14)}`,
        },
        Select: {
          activeOutlineColor: hexToRgba(primaryColor, 0.14),
        },
        Segmented: {
          trackPadding: 3,
          itemSelectedBg: isDark ? '#2a2e36' : '#ffffff',
          trackBg: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(13, 19, 33, 0.055)',
        },
        Tabs: {
          horizontalItemGutter: 24,
          titleFontSize: 14,
        },
        Breadcrumb: {
          fontSize: 13,
          itemColor: isDark ? 'rgba(236, 238, 243, 0.5)' : 'rgba(13, 19, 33, 0.5)',
          lastItemColor: isDark ? 'rgba(236, 238, 243, 0.92)' : surface.text,
          separatorMargin: 6,
        },
        Modal: {
          titleFontSize: 17,
        },
        Dropdown: {
          paddingBlock: 6,
        },
        Tag: {
          defaultBg: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(13, 19, 33, 0.04)',
        },
        Typography: {
          titleMarginBottom: '0.35em',
        },
        Statistic: {
          contentFontSize: 26,
        },
        Avatar: {
          // antd's -8px hides most of the second initial on small stacked
          // avatars (kanban cards, project rows). A ring in the surface colour
          // keeps each one distinct.
          groupOverlapping: -5,
          groupBorderColor: surface.card,
        },
      },
    }),
    [algorithm, primaryColor, surface, isDark, borderRadius, cardRadius, reducedMotion]
  );

  return (
    <ThemeModeContext.Provider value={contextValue}>
      <ConfigProvider
        direction={direction}
        locale={ANTD_LOCALES[language] || enUS}
        card={{ variant: 'outlined' }}
        theme={themeConfig}
      >
        <AntApp>
          <ThemeCssVars />
          {children}
        </AntApp>
      </ConfigProvider>
    </ThemeModeContext.Provider>
  );
};
