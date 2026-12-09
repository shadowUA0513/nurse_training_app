import { useState } from 'react'
import { Alert, Badge, Button, Card, Container, SegmentedControl, SimpleGrid, Stack, Table, Text, Title } from '@mantine/core'
import { IconCircleCheck, IconCreditCard, IconLogin } from '@tabler/icons-react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { billingApi } from '../../api'
import type { Plan, Provider } from '../../api/types'
import PlanCard from '../../components/PlanCard'
import QueryState from '../../components/QueryState'
import { useApiError } from '../../hooks/useApiError'
import { fmtDate, fmtDateTime, fmtSum } from '../../lib/format'
import { useIsAuthed } from '../../store/auth'

const statusColor = { pending: 'gray', paid: 'success', cancelled: 'error' } as const

export default function PricingPage() {
  const { t } = useTranslation()
  const { notify } = useApiError()
  const authed = useIsAuthed()
  const [provider, setProvider] = useState<Provider>('payme')
  const plans = useQuery({ queryKey: ['plans'], queryFn: billingApi.plans })
  const sub = useQuery({ queryKey: ['subscription'], queryFn: billingApi.subscription, enabled: authed })
  const payments = useQuery({ queryKey: ['payments'], queryFn: () => billingApi.payments(), enabled: authed })

  const checkout = useMutation({
    mutationFn: (plan: Plan) => billingApi.checkout(plan.id, provider),
    // The provider sends the user back to /payments/result?payment_id=...
    onSuccess: (r) => {
      window.location.href = r.pay_url
    },
    onError: notify,
  })

  return (
    <Container size={1200} py={48}>
      <Stack gap="xl">
        <Stack gap={6} align="center" ta="center">
          <Title order={1} fz={{ base: 30, sm: 40 }}>
            {t('pricing.title')}
          </Title>
          <Text c="dimmed" size="lg">
            {t('pricing.subtitle')}
          </Text>
        </Stack>

        {authed && sub.data && (
          <Alert
            color={sub.data.active ? 'success' : 'gray'}
            variant="light"
            icon={<IconCircleCheck />}
            maw={720}
            mx="auto"
            w="100%"
          >
            {sub.data.active ? `${t('pricing.active', { date: fmtDate(sub.data.active_until) })}. ${t('pricing.extendNote')}` : t('pricing.none')}
          </Alert>
        )}

        {authed && (
          <Stack gap={6} align="center">
            <Text size="sm" fw={600}>
              {t('pricing.payWith')}
            </Text>
            <SegmentedControl
              size="md"
              value={provider}
              onChange={(v) => setProvider(v as Provider)}
              data={[
                { value: 'payme', label: 'Payme' },
                { value: 'click', label: 'Click' },
              ]}
            />
          </Stack>
        )}

        {!plans.data ? (
          <QueryState error={plans.error} onRetry={plans.refetch} />
        ) : plans.data.length === 0 ? (
          <Text ta="center" c="dimmed">
            {t('pricing.noPlans')}
          </Text>
        ) : (
          <SimpleGrid
            cols={{ base: 1, sm: Math.min(2, plans.data.length), md: Math.min(3, plans.data.length) }}
            spacing="lg"
            maw={plans.data.length === 1 ? 440 : plans.data.length === 2 ? 880 : undefined}
            mx="auto"
            w="100%"
          >
            {plans.data.map((p, i) => (
              <PlanCard key={p.id} plan={p} highlight={i === 0}>
                {authed ? (
                  <Button
                    fullWidth
                    size="md"
                    leftSection={<IconCreditCard size={18} />}
                    loading={checkout.isPending && checkout.variables?.id === p.id}
                    onClick={() => checkout.mutate(p)}
                  >
                    {t('pricing.buy')} · {provider === 'payme' ? 'Payme' : 'Click'}
                  </Button>
                ) : (
                  <Button fullWidth size="md" leftSection={<IconLogin size={18} />} component={Link} to="/login?next=/pricing">
                    {t('pricing.loginToBuy')}
                  </Button>
                )}
              </PlanCard>
            ))}
          </SimpleGrid>
        )}

        {authed && payments.data && payments.data.items.length > 0 && (
          <Card padding="lg" mt="lg">
            <Text fw={700} size="lg" mb="md">
              {t('pricing.history')}
            </Text>
            <Table.ScrollContainer minWidth={560}>
              <Table verticalSpacing="sm">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>{t('pricing.number')}</Table.Th>
                    <Table.Th>{t('pricing.title')}</Table.Th>
                    <Table.Th>{t('pricing.amount')}</Table.Th>
                    <Table.Th>{t('pricing.status')}</Table.Th>
                    <Table.Th>{t('pricing.date')}</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {payments.data.items.map((p) => (
                    <Table.Tr key={p.id}>
                      <Table.Td>{p.number}</Table.Td>
                      <Table.Td>
                        <Text size="sm">{p.plan_name}</Text>
                        <Text size="xs" c="dimmed" tt="capitalize">
                          {p.provider}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        {fmtSum(p.amount_tiyin)} {t('common.sum')}
                      </Table.Td>
                      <Table.Td>
                        <Badge color={statusColor[p.status]} variant="light">
                          {t(`pricing.statuses.${p.status}`)}
                        </Badge>
                      </Table.Td>
                      <Table.Td>{fmtDateTime(p.paid_at ?? p.created_at)}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          </Card>
        )}
      </Stack>
    </Container>
  )
}
