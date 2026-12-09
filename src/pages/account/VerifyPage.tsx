import { useState } from 'react'
import { Alert, Button, Card, Container, Group, Stack, Text, TextInput, ThemeIcon, Title } from '@mantine/core'
import { IconSearch, IconShieldCheck } from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import { certificatesApi } from '../../api'
import { useApiError } from '../../hooks/useApiError'
import { useL10n } from '../../hooks/useL10n'
import { fmtDate } from '../../lib/format'

/** Public: anyone can check a certificate by its code. */
export default function VerifyPage() {
  const { t } = useTranslation()
  const { l } = useL10n()
  const { message } = useApiError()
  const navigate = useNavigate()
  const code = useParams().code ?? ''
  const [input, setInput] = useState(code)
  const q = useQuery({ queryKey: ['verify', code], queryFn: () => certificatesApi.verify(code), enabled: !!code, retry: false })

  return (
    <Container size={640} py={64}>
      <Stack gap="xl">
        <Stack align="center" ta="center" gap="xs">
          <ThemeIcon size={64} radius="xl" variant="light" color="brand">
            <IconShieldCheck size={34} />
          </ThemeIcon>
          <Title order={1} fz={32}>
            {t('certificates.verifyTitle')}
          </Title>
          <Text c="dimmed">{t('certificates.verifySubtitle')}</Text>
        </Stack>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (input.trim()) navigate(`/verify/${encodeURIComponent(input.trim().toUpperCase())}`)
          }}
        >
          <Group gap="sm" wrap="nowrap">
            <TextInput
              size="lg"
              style={{ flex: 1 }}
              placeholder="K7Q2-M9XR-4TPA"
              value={input}
              onChange={(e) => setInput(e.currentTarget.value)}
              styles={{ input: { fontFamily: 'monospace', letterSpacing: '0.08em', textTransform: 'uppercase' } }}
            />
            <Button size="lg" type="submit" leftSection={<IconSearch size={18} />} loading={q.isFetching}>
              {t('certificates.verifyBtn')}
            </Button>
          </Group>
        </form>
        {q.error && <Alert color="error">{message(q.error)}</Alert>}
        {q.data && (
          <Card padding="xl" style={{ borderTop: '4px solid var(--mantine-color-success-6)' }}>
            <Stack gap="md">
              <Group gap="xs" c="success.7">
                <IconShieldCheck />
                <Text fw={700}>{t('certificates.valid')}</Text>
              </Group>
              <div>
                <Text size="sm" c="dimmed">
                  {t('certificates.holder')}
                </Text>
                <Text fw={700} size="lg">
                  {q.data.full_name}
                </Text>
              </div>
              <div>
                <Text size="sm" c="dimmed">
                  {t('certificates.course')}
                </Text>
                <Text fw={700}>{l(q.data.course_title)}</Text>
              </div>
              <Group gap="xl">
                <div>
                  <Text size="sm" c="dimmed">
                    {t('certificates.code')}
                  </Text>
                  <Text ff="monospace" fw={700}>
                    {q.data.code}
                  </Text>
                </div>
                <div>
                  <Text size="sm" c="dimmed">
                    {t('pricing.date')}
                  </Text>
                  <Text fw={600}>{fmtDate(q.data.issued_at)}</Text>
                </div>
              </Group>
            </Stack>
          </Card>
        )}
      </Stack>
    </Container>
  )
}
