import { Button, Card, Container, Loader, Stack, Text, ThemeIcon, Title } from '@mantine/core'
import { IconCircleCheck, IconX } from '@tabler/icons-react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import { billingApi } from '../../api'
import QueryState from '../../components/QueryState'
import { fmtDate } from '../../lib/format'

/** The provider returns here with ?payment_id=; poll until paid or cancelled. */
export default function PaymentResultPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const id = useSearchParams()[0].get('payment_id') ?? ''
  const q = useQuery({
    queryKey: ['payment', id],
    queryFn: () => billingApi.payment(id),
    enabled: !!id,
    refetchInterval: (query) => (query.state.data?.status === 'pending' ? 3000 : false),
  })
  const status = q.data?.status
  const sub = useQuery({ queryKey: ['subscription'], queryFn: billingApi.subscription, enabled: status === 'paid' })

  useEffect(() => {
    if (status === 'paid') ['course', 'courses', 'lesson', 'payments'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
  }, [status, qc])

  return (
    <Container size={560} py={80}>
      <Card padding={40} ta="center">
        {!q.data ? (
          q.error ? (
            <QueryState error={q.error} onRetry={q.refetch} />
          ) : (
            <Stack align="center">
              <Loader />
              <Text>{t('payment.pending')}</Text>
            </Stack>
          )
        ) : status === 'pending' ? (
          <Stack align="center" gap="md">
            <Loader size="lg" />
            <Title order={3}>{t('payment.pending')}</Title>
          </Stack>
        ) : status === 'paid' ? (
          <Stack align="center" gap="md">
            <ThemeIcon size={72} radius="xl" color="success" variant="light">
              <IconCircleCheck size={40} />
            </ThemeIcon>
            <Title order={2}>{t('payment.paid')}</Title>
            {sub.data?.active_until && <Text c="dimmed">{t('pricing.active', { date: fmtDate(sub.data.active_until) })}</Text>}
            <Button size="md" component={Link} to="/courses">
              {t('payment.toCourses')}
            </Button>
          </Stack>
        ) : (
          <Stack align="center" gap="md">
            <ThemeIcon size={72} radius="xl" color="error" variant="light">
              <IconX size={40} />
            </ThemeIcon>
            <Title order={2}>{t('payment.cancelled')}</Title>
            <Button size="md" component={Link} to="/pricing">
              {t('payment.tryAgain')}
            </Button>
          </Stack>
        )}
      </Card>
    </Container>
  )
}
