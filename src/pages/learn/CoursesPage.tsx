import { Alert, Button, Container, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core'
import { IconCrown, IconCircleCheck } from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { billingApi, catalogApi } from '../../api'
import CourseCardItem from '../../components/CourseCardItem'
import QueryState from '../../components/QueryState'
import { fmtDate } from '../../lib/format'

export default function CoursesPage() {
  const { t } = useTranslation()
  const q = useQuery({ queryKey: ['courses'], queryFn: catalogApi.courses })
  const sub = useQuery({ queryKey: ['subscription'], queryFn: billingApi.subscription })

  return (
    <Container size={1200} py={40}>
      <Stack gap="xl">
        <div>
          <Title order={1}>{t('courses.title')}</Title>
          <Text c="dimmed" mt={4}>
            {t('courses.subtitle')}
          </Text>
        </div>
        {sub.data &&
          (sub.data.active ? (
            <Alert color="success" variant="light" icon={<IconCircleCheck />}>
              {t('courses.subActive', { date: fmtDate(sub.data.active_until) })}
            </Alert>
          ) : (
            <Alert color="warning" variant="light" icon={<IconCrown />}>
              <Group justify="space-between">
                <Text size="sm">{t('courses.subNone')}</Text>
                <Button size="xs" color="warning" component={Link} to="/pricing">
                  {t('nav.getPro')}
                </Button>
              </Group>
            </Alert>
          ))}
        {!q.data ? (
          <QueryState error={q.error} onRetry={q.refetch} />
        ) : q.data.length === 0 ? (
          <Text c="dimmed">{t('courses.empty')}</Text>
        ) : (
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
            {q.data.map((c) => (
              <CourseCardItem key={c.id} course={c} />
            ))}
          </SimpleGrid>
        )}
      </Stack>
    </Container>
  )
}
