import { Badge, Button, Card, Container, Group, SimpleGrid, Stack, Text, ThemeIcon, Title } from '@mantine/core'
import { IconCertificate, IconDownload, IconShieldCheck } from '@tabler/icons-react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { certificatesApi } from '../../api'
import type { Certificate } from '../../api/types'
import QueryState from '../../components/QueryState'
import { useApiError } from '../../hooks/useApiError'
import { useL10n } from '../../hooks/useL10n'
import { fmtDate } from '../../lib/format'

export default function CertificatesPage() {
  const { t } = useTranslation()
  const { l, lang } = useL10n()
  const { notify } = useApiError()
  const q = useQuery({ queryKey: ['certificates'], queryFn: certificatesApi.mine })

  const download = useMutation({
    mutationFn: async (c: Certificate) => {
      const blob = await certificatesApi.pdf(c.id, lang)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `certificate-${c.code}.pdf`
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    },
    onError: notify,
  })

  return (
    <Container size={1200} py={40}>
      <Stack gap="xl">
        <Group justify="space-between">
          <Title order={1}>{t('certificates.title')}</Title>
          <Button variant="default" leftSection={<IconShieldCheck size={16} />} component={Link} to="/verify">
            {t('nav.verify')}
          </Button>
        </Group>
        {!q.data ? (
          <QueryState error={q.error} onRetry={q.refetch} />
        ) : q.data.length === 0 ? (
          <Card padding={40}>
            <Stack align="center" ta="center">
              <ThemeIcon size={64} radius="xl" variant="light" color="gray">
                <IconCertificate size={32} />
              </ThemeIcon>
              <Text c="dimmed" maw={420}>
                {t('certificates.empty')}
              </Text>
              <Button component={Link} to="/courses">
                {t('nav.courses')}
              </Button>
            </Stack>
          </Card>
        ) : (
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
            {q.data.map((c) => (
              <Card key={c.id} padding="xl" style={{ borderTop: '4px solid var(--mantine-color-brand-6)' }}>
                <Stack gap="md">
                  <Group justify="space-between" align="flex-start">
                    <ThemeIcon size={52} radius="md" variant="light" color="brand">
                      <IconCertificate size={28} />
                    </ThemeIcon>
                    <Badge variant="light" size="lg" ff="monospace">
                      {c.code}
                    </Badge>
                  </Group>
                  <div>
                    <Text fw={700} fz={20}>
                      {l(c.course_title)}
                    </Text>
                    <Text c="dimmed" size="sm">
                      {c.full_name} · {t('certificates.issued', { date: fmtDate(c.issued_at) })}
                    </Text>
                  </div>
                  <Group>
                    <Button
                      leftSection={<IconDownload size={16} />}
                      loading={download.isPending && download.variables?.id === c.id}
                      onClick={() => download.mutate(c)}
                    >
                      {t('certificates.download')}
                    </Button>
                    <Button variant="subtle" component={Link} to={`/verify/${c.code}`}>
                      {t('certificates.verifyBtn')}
                    </Button>
                  </Group>
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
        )}
      </Stack>
    </Container>
  )
}
