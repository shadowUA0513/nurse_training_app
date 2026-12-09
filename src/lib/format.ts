import dayjs from 'dayjs'

export const fmtDate = (iso?: string | null) => (iso ? dayjs(iso).format('DD.MM.YYYY') : '—')
export const fmtDateTime = (iso?: string | null) => (iso ? dayjs(iso).format('DD.MM.YYYY HH:mm') : '—')
/** Prices come in tiyin: 1 sum = 100 tiyin. */
export const fmtSum = (tiyin: number) => Math.round(tiyin / 100).toLocaleString('ru-RU').replace(/\u00a0|,/g, ' ')
export const fmtDuration = (sec: number) => `${Math.max(1, Math.round(sec / 60))}`

/** Keeps the 9 local digits of an Uzbek number (drops a leading 998). */
export function phoneDigits(input: string): string {
  let d = input.replace(/\D/g, '')
  if (d.startsWith('998') && d.length > 9) d = d.slice(3)
  return d.slice(0, 9)
}
/** "901234567" -> "90 123 45 67" */
export function formatPhoneLocal(d: string): string {
  return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' ')
}
export const toApiPhone = (d: string) => `+998${d}`
