import { SegmentedControl } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import { authApi } from '../api'
import type { Lang } from '../api/types'
import { setLanguage } from '../i18n'
import { useAuth } from '../store/auth'

export default function LanguageSwitch({ size = 'xs' }: { size?: 'xs' | 'sm' }) {
  const { i18n } = useTranslation()
  const user = useAuth((s) => s.user)
  const setUser = useAuth((s) => s.setUser)

  const change = async (v: string) => {
    const lang = v as Lang
    await setLanguage(lang)
    if (user) {
      setUser({ ...user, language: lang })
      authApi.updateMe({ language: lang }).catch(() => undefined)
    }
  }

  return (
    <SegmentedControl
      size={size}
      value={i18n.language === 'uz' ? 'uz' : 'ru'}
      onChange={change}
      data={[
        { value: 'ru', label: 'RU' },
        { value: 'uz', label: 'UZ' },
      ]}
    />
  )
}
