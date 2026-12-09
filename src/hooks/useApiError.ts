import { notifications } from '@mantine/notifications'
import { useTranslation } from 'react-i18next'
import { errorCode, errorMessage } from '../api/client'

export function useApiError() {
  const { t, i18n } = useTranslation()
  const message = (e: unknown) => {
    const code = errorCode(e)
    if (i18n.exists(`errors.${code}`)) return t(`errors.${code}`)
    return code === 'UNKNOWN' ? t('errors.UNKNOWN') : errorMessage(e)
  }
  const notify = (e: unknown) => notifications.show({ color: 'error', message: message(e) })
  return { message, notify }
}
