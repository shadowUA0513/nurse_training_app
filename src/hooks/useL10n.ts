import { useTranslation } from 'react-i18next'
import type { Lang, LocalizedText } from '../api/types'

/** Picks the current UI language from an ru/uz pair, falling back to the other one. */
export function useL10n() {
  const { i18n } = useTranslation()
  const lang: Lang = i18n.language === 'ru' ? 'ru' : 'uz'
  const l = (v: LocalizedText | null | undefined) => (v ? v[lang] || v[lang === 'ru' ? 'uz' : 'ru'] : '')
  return { lang, l }
}
