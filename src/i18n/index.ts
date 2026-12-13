import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import dayjs from 'dayjs'
import 'dayjs/locale/ru'
import 'dayjs/locale/uz-latn'
import ru from './locales/ru.json'
import uzJson from './locales/uz.json'
import type { Lang } from '../api/types'

// Compile-time check: uz.json must have exactly the same keys as ru.json.
export type Messages = typeof ru
const uz: Messages = uzJson

export const LANG_KEY = 'nt_lang'
const initial = (localStorage.getItem(LANG_KEY) as Lang | null) ?? 'uz'

i18n.use(initReactI18next).init({
  resources: { ru: { translation: ru }, uz: { translation: uz } },
  lng: initial,
  fallbackLng: 'ru',
  interpolation: { escapeValue: false },
})

export const dayjsLocale = (lang: Lang) => (lang === 'uz' ? 'uz-latn' : 'ru')
dayjs.locale(dayjsLocale(initial))

export function setLanguage(lang: Lang) {
  localStorage.setItem(LANG_KEY, lang)
  dayjs.locale(dayjsLocale(lang))
  document.documentElement.lang = lang
  return i18n.changeLanguage(lang)
}

export default i18n
