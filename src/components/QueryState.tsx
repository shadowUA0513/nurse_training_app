import { Alert, Button, Center, Loader } from '@mantine/core'
import { IconAlertCircle } from '@tabler/icons-react'
import { useTranslation } from 'react-i18next'
import { useApiError } from '../hooks/useApiError'

export default function QueryState({ error, onRetry }: { error?: unknown; onRetry?: () => void }) {
  const { t } = useTranslation()
  const { message } = useApiError()
  if (!error)
    return (
      <Center py="xl">
        <Loader />
      </Center>
    )
  return (
    <Alert color="error" icon={<IconAlertCircle />} title={message(error)}>
      {onRetry && (
        <Button size="xs" variant="light" color="error" onClick={onRetry}>
          {t('common.retry')}
        </Button>
      )}
    </Alert>
  )
}
