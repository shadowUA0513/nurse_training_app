import { createTheme, rem, type CSSVariablesResolver, type MantineColorsTuple } from '@mantine/core'

/*
 * Hamshira+ — Indigo + Warm Ivory (light) and a plain neutral dark mode.
 *
 * Single source of truth for colors. Every page uses these via Mantine color names
 * (brand / success / error / warning / coral / gray) or the CSS variables below.
 * Shade 6 of each tuple is the exact palette color; shade 7 is its hover.
 */
export const palette = {
  primary: '#6257D9',
  primaryHover: '#5146C6',
  primaryLight: '#F0EEFF',
  bg: '#F7F5F2',
  card: '#FFFFFF',
  bgSecondary: '#F3F1F8',
  text: '#292640',
  textSecondary: '#777489',
  textMuted: '#A09DAF',
  border: '#E9E6EF',
  coral: '#E87961',
  success: '#39856D',
  error: '#D65F65',
  warning: '#D49A45',
} as const

// Dark mode: plain neutral greys, indigo only as the accent.
export const paletteDark = {
  bg: '#18181B',
  card: '#202023',
  bgSecondary: '#2A2A2E',
  text: '#E4E4E7',
  textSecondary: '#A1A1AA',
  textMuted: '#71717A',
  border: '#34343A',
  primaryText: '#AAA2EF',
} as const

const brand: MantineColorsTuple = [
  '#F0EEFF', '#E3E0FC', '#C8C2F6', '#AAA2EF', '#8F85E8', '#786DE0', '#6257D9', '#5146C6', '#4339A8', '#362E8A',
]
const success: MantineColorsTuple = [
  '#EBF4F0', '#D4E8DF', '#AAD2C2', '#7EBAA3', '#5BA48A', '#479479', '#39856D', '#2F705C', '#265C4B', '#1C473A',
]
const error: MantineColorsTuple = [
  '#FCEFEF', '#F7DADB', '#EEB4B7', '#E58E92', '#DD7379', '#D9676D', '#D65F65', '#BF4A51', '#9F3C42', '#7F2F34',
]
const warning: MantineColorsTuple = [
  '#FBF4E9', '#F5E6CD', '#EBCD9C', '#E1B56D', '#D9A553', '#D69E4A', '#D49A45', '#B98234', '#8F6326', '#6E4C1D',
]
const coral: MantineColorsTuple = [
  '#FDF1EE', '#FADCD5', '#F4B8AA', '#EE957F', '#EB866E', '#E97D66', '#E87961', '#D2624A', '#AE4F3A', '#8D3F2F',
]
// Neutral scale built from the ivory / lavender / ink palette.
const gray: MantineColorsTuple = [
  '#F7F5F2', '#F3F1F8', '#E9E6EF', '#D9D6E1', '#BEBBC9', '#A09DAF', '#777489', '#5E5B72', '#45425A', '#292640',
]

// Mantine dark scale: 0 text, 2 dimmed, 4 border, 5 hover, 6 inputs, 7 cards/body, 8 page.
const dark: MantineColorsTuple = [
  '#E4E4E7', '#C8C8CD', '#A1A1AA', '#71717A', '#34343A', '#2F2F34', '#2A2A2E', '#202023', '#18181B', '#121214',
]

export const SANS = '"Golos Text", "Segoe UI", system-ui, sans-serif'
// Book serif for headings: gives the UI an editorial, made-by-hand voice instead of all-sans SaaS.
export const SERIF = 'Literata, Georgia, "Times New Roman", serif'

export const theme = createTheme({
  primaryColor: 'brand',
  primaryShade: 6,
  autoContrast: true,
  // Default Mantine color names are mapped onto the palette so nothing outside it can render.
  colors: {
    brand, success, error, warning, coral, gray, dark,
    teal: brand, blue: brand, indigo: brand, violet: brand,
    green: success, red: error, yellow: warning, orange: warning,
  },
  white: palette.card,
  black: palette.text,
  defaultRadius: 'md',
  radius: { xs: rem(3), sm: rem(4), md: rem(6), lg: rem(8), xl: rem(12) },
  fontFamily: SANS,
  headings: {
    fontFamily: SERIF,
    fontWeight: '600',
    sizes: {
      h1: { fontSize: rem(36), lineHeight: '1.15' },
      h2: { fontSize: rem(26), lineHeight: '1.25' },
      h3: { fontSize: rem(20), lineHeight: '1.3' },
    },
  },
  // Flat, paper-like: borders do the work, shadows stay barely there.
  shadows: {
    xs: 'none',
    sm: '0 1px 0 rgba(41, 38, 64, 0.04)',
    md: '0 2px 6px rgba(41, 38, 64, 0.08)',
    lg: '0 4px 14px rgba(41, 38, 64, 0.1)',
  },
  components: {
    Card: { defaultProps: { radius: 'lg', padding: 'lg', shadow: 'xs', withBorder: true } },
    Paper: { defaultProps: { radius: 'lg' } },
    Button: { defaultProps: { radius: 'md' }, styles: { root: { fontWeight: 600 } } },
    Badge: { defaultProps: { radius: 'sm' }, styles: { root: { textTransform: 'none', fontWeight: 600 } } },
    Title: { styles: { root: { letterSpacing: '-0.01em' } } },
  },
})

export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    '--app-bg': palette.bg,
    '--surface': palette.card,
    '--surface-2': palette.bgSecondary,
    '--line': palette.border,
    '--text-muted': palette.textMuted,
    '--mantine-color-body': palette.card,
    '--mantine-color-text': palette.text,
    '--mantine-color-dimmed': palette.textSecondary,
    '--mantine-color-placeholder': palette.textMuted,
    '--mantine-color-default-border': palette.border,
    '--mantine-color-default-hover': palette.bgSecondary,
    '--mantine-color-anchor': palette.primary,
    '--mantine-color-error': palette.error,
    // Light (tinted) variants: lavender backgrounds, readable text.
    '--mantine-color-brand-light': palette.primaryLight,
    '--mantine-color-brand-light-hover': '#E3E0FC',
    '--mantine-color-brand-text': palette.primary,
    '--mantine-color-success-light-color': '#2F705C',
    '--mantine-color-error-light-color': '#BF4A51',
    '--mantine-color-warning-light-color': '#8F6326',
    '--mantine-color-coral-light-color': '#B9533D',
    '--mantine-color-gray-light-color': palette.textSecondary,
  },
  dark: {
    '--app-bg': paletteDark.bg,
    '--surface': paletteDark.card,
    '--surface-2': paletteDark.bgSecondary,
    '--line': paletteDark.border,
    '--text-muted': paletteDark.textMuted,
    '--mantine-color-body': paletteDark.card,
    '--mantine-color-text': paletteDark.text,
    '--mantine-color-dimmed': paletteDark.textSecondary,
    '--mantine-color-placeholder': paletteDark.textMuted,
    '--mantine-color-default-border': paletteDark.border,
    '--mantine-color-default-hover': paletteDark.bgSecondary,
    '--mantine-color-anchor': paletteDark.primaryText,
    '--mantine-color-error': '#E58E92',
    // Tinted variants: translucent fills, lighter text so it stays readable on dark.
    '--mantine-color-brand-light': 'rgba(98, 87, 217, 0.16)',
    '--mantine-color-brand-light-hover': 'rgba(98, 87, 217, 0.24)',
    '--mantine-color-brand-text': paletteDark.primaryText,
    '--mantine-color-brand-light-color': paletteDark.primaryText,
    '--mantine-color-success-light-color': '#7EBAA3',
    '--mantine-color-error-light-color': '#E58E92',
    '--mantine-color-warning-light-color': '#E1B56D',
    '--mantine-color-coral-light-color': '#EE957F',
    '--mantine-color-gray-light-color': paletteDark.textSecondary,
    '--mantine-color-gray-light': 'rgba(255, 255, 255, 0.06)',
  },
})
