import { Badge, Card, Group, Stack, Text, ThemeIcon } from '@mantine/core'
import { IconCheck } from '@tabler/icons-react'
import { useTranslation } from 'react-i18next'
import type { Plan } from '../api/types'
import { fmtSum } from '../lib/format'

export default function PlanCard({ plan, highlight, children }: { plan: Plan; highlight?: boolean; children?: React.ReactNode }) {
  const { t } = useTranslation()
  const includes = t('pricing.includes', { returnObjects: true }) as string[]
  return (
    <Card
      padding="xl"
      h="100%"
      shadow={highlight ? 'lg' : 'xs'}
      style={highlight ? { borderColor: 'var(--mantine-color-brand-filled)', borderWidth: 2 } : undefined}
    >
      <Stack gap="lg" h="100%">
        <Group justify="space-between" align="flex-start" wrap="nowrap">
          <Text fw={700} size="lg" lh={1.3}>
            {plan.name}
          </Text>
          <Badge variant="light" style={{ flex: 'none' }}>
            {plan.period_days} {t('common.days')}
          </Badge>
        </Group>
        <div>
          <Text component="span" fz={40} fw={750} lh={1} style={{ letterSpacing: '-0.03em' }}>
            {fmtSum(plan.price_tiyin)}
          </Text>{' '}
          <Text component="span" c="dimmed" fw={500}>
            {t('common.sum')}
          </Text>
          <Text size="sm" c="dimmed" mt={6}>
            {t('pricing.perDays', { n: plan.period_days })}
          </Text>
        </div>
        <Stack gap={10}>
          {includes.map((i) => (
            <Group key={i} gap={10} wrap="nowrap">
              <ThemeIcon size={20} radius="xl" variant="light">
                <IconCheck size={13} stroke={3} />
              </ThemeIcon>
              <Text size="sm">{i}</Text>
            </Group>
          ))}
        </Stack>
        <div style={{ marginTop: 'auto' }}>{children}</div>
      </Stack>
    </Card>
  )
}
