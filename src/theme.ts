import { createTheme, rem, type CSSVariablesResolver, type MantineColorsTuple } from '@mantine/core'

// Clean clinical look: white surfaces, cool neutral greys, soft teal / mint accent.
const brand: MantineColorsTuple = [
  '#ebf9f8', '#d8f1f0', '#b0e3e1', '#84d3d1', '#5fc6c3', '#43bcb9', '#2db2af', '#14a3a0', '#0f8f8c', '#0b7a78',
]

export const SANS = '"Golos Text", Inter, "Segoe UI", system-ui, sans-serif'

export const theme = createTheme({
  primaryColor: 'brand',
  primaryShade: { light: 7, dark: 6 },
  colors: { brand },
  black: '#0f172a',
  defaultRadius: 'md',
  radius: { xs: rem(4), sm: rem(6), md: rem(10), lg: rem(14), xl: rem(20) },
  fontFamily: SANS,
  headings: {
    fontFamily: SANS,
    fontWeight: '700',
    sizes: {
      h1: { fontSize: rem(36), lineHeight: '1.15' },
      h2: { fontSize: rem(26), lineHeight: '1.25' },
      h3: { fontSize: rem(20), lineHeight: '1.3' },
    },
  },
  shadows: {
    xs: '0 1px 2px rgba(15, 23, 42, 0.05)',
    sm: '0 1px 2px rgba(15, 23, 42, 0.06)',
    md: '0 6px 20px -8px rgba(15, 23, 42, 0.15)',
    lg: '0 16px 40px -16px rgba(15, 23, 42, 0.22)',
  },
  components: {
    Card: { defaultProps: { radius: 'lg', padding: 'lg', shadow: 'xs', withBorder: true } },
    Paper: { defaultProps: { radius: 'lg' } },
    Button: { defaultProps: { radius: 'md' }, styles: { root: { fontWeight: 600 } } },
    Badge: { defaultProps: { radius: 'sm' }, styles: { root: { textTransform: 'none', fontWeight: 600 } } },
    Title: { styles: { root: { letterSpacing: '-0.02em' } } },
  },
})

export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    '--mantine-color-text': '#0f172a',
    '--mantine-color-dimmed': '#5b6475',
    '--mantine-color-default-border': '#e4e7ec',
  },
  dark: {},
})
