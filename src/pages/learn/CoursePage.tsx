import { Anchor, Badge, Breadcrumbs, Button, Card, Container, Grid, Group, Progress, RingProgress, Stack, Text, ThemeIcon, Title } from '@mantine/core'
import { IconCertificate, IconCheck, IconClipboardCheck, IconCrown, IconLock, IconPlayerPlay, IconVideo } from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { catalogApi } from '../../api'
import type { LessonCard } from '../../api/types'
import QueryState from '../../components/QueryState'
import { useL10n } from '../../hooks/useL10n'
import { fmtDuration } from '../../lib/format'

function LessonRow({ lesson, index, isNext }: { lesson: LessonCard; index: number; isNext: boolean }) {
  const { t } = useTranslation()
  const { l } = useL10n()
  const locked = lesson.status === 'locked' || lesson.requires_subscription
  const done = lesson.status === 'completed'
  const icon = done ? (
    <ThemeIcon color="success" radius="xl" size={36}>
      <IconCheck size={18} stroke={3} />
    </ThemeIcon>
  ) : locked ? (
    <ThemeIcon color="gray" variant="light" radius="xl" size={36}>
      {lesson.requires_subscription ? <IconCrown size={18} /> : <IconLock size={18} />}
    </ThemeIcon>
  ) : (
    <ThemeIcon radius="xl" size={36} variant={isNext ? 'filled' : 'light'}>
      <IconPlayerPlay size={16} />
    </ThemeIcon>
  )
  return (
    <Card
      component={Link}
      to={`/lessons/${lesson.id}`}
      padding="md"
      className="lift"
      shadow={isNext ? 'md' : 'xs'}
      style={isNext ? { borderColor: 'var(--mantine-color-brand-filled)' } : undefined}
    >
      <Group wrap="nowrap" justify="space-between">
        <Group wrap="nowrap" gap="md">
          {icon}
          <div>
            <Text size="xs" c="dimmed" fw={600}>
              {index}
            </Text>
            <Text fw={600} c={locked ? 'dimmed' : undefined} lh={1.3}>
              {l(lesson.title)}
            </Text>
            <Group gap={12} mt={4}>
              {lesson.has_video && (
                <Group gap={4} c="dimmed">
                  <IconVideo size={14} />
                  <Text size="xs">
                    {lesson.duration_sec ? `${fmtDuration(lesson.duration_sec)} ${t('common.min')}` : t('course.video')}
                  </Text>
                </Group>
              )}
              {lesson.has_test && (
                <Group gap={4} c={lesson.test_passed ? 'green.7' : 'dimmed'}>
                  <IconClipboardCheck size={14} />
                  <Text size="xs">{t('course.test')}</Text>
                </Group>
              )}
            </Group>
          </div>
        </Group>
        <Group gap={6} wrap="nowrap">
          {lesson.is_free && (
            <Badge color="brand" variant="light">
              {t('course.free')}
            </Badge>
          )}
          {lesson.requires_subscription && (
            <Badge color="warning" variant="light" visibleFrom="xs">
              {t('course.paid')}
            </Badge>
          )}
          {done && (
            <Badge color="success" variant="light" visibleFrom="xs">
              {t('course.completed')}
            </Badge>
          )}
        </Group>
      </Group>
    </Card>
  )
}

export default function CoursePage() {
  const id = useParams().id!
  const { t } = useTranslation()
  const { l } = useL10n()
  const q = useQuery({ queryKey: ['course', id], queryFn: () => catalogApi.course(id) })
  if (!q.data) {
    return (
      <Container size={1200} py={40}>
        <QueryState error={q.error} onRetry={q.refetch} />
      </Container>
    )
  }
  const c = q.data
  let n = 0

  return (
    <Container size={1200} py={40}>
      <Stack gap="xl">
        <Breadcrumbs>
          <Anchor component={Link} to="/courses" size="sm">
            {t('nav.courses')}
          </Anchor>
          <Text size="sm">{l(c.title)}</Text>
        </Breadcrumbs>

        <Grid gap="xl">
          <Grid.Col span={{ base: 12, md: 8 }} order={{ base: 2, md: 1 }}>
            <Stack gap="xl">
              <div>
                <Title order={1}>{l(c.title)}</Title>
                <Text c="dimmed" mt="xs" size="lg">
                  {l(c.description)}
                </Text>
              </div>
              {c.modules.map((m, mi) => (
                <Stack key={m.id} gap="sm">
                  <div>
                    <Text size="xs" fw={700} c="brand" tt="uppercase" style={{ letterSpacing: '0.06em' }}>
                      {t('course.module', { n: mi + 1 })}
                    </Text>
                    <Text fw={700} fz={20}>
                      {l(m.title)}
                    </Text>
                    {l(m.description) && (
                      <Text size="sm" c="dimmed">
                        {l(m.description)}
                      </Text>
                    )}
                  </div>
                  {m.lessons.map((lesson) => (
                    <LessonRow key={lesson.id} lesson={lesson} index={++n} isNext={lesson.id === c.next_lesson_id} />
                  ))}
                </Stack>
              ))}
            </Stack>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 4 }} order={{ base: 1, md: 2 }}>
            <Card padding="xl" style={{ position: 'sticky', top: 88 }}>
              <Stack align="center" ta="center" gap="md">
                <RingProgress
                  size={140}
                  thickness={12}
                  roundCaps
                  sections={[{ value: c.progress_percent, color: c.progress_percent === 100 ? 'success' : 'brand' }]}
                  label={
                    <Text fw={700} fz={28} ta="center">
                      {c.progress_percent}%
                    </Text>
                  }
                />
                <div>
                  <Text fw={700}>{t('course.progress')}</Text>
                  <Text size="sm" c="dimmed">
                    {t('courses.lessonsDone', { done: c.lessons_completed, total: c.lessons_total })}
                  </Text>
                </div>
                <Progress value={c.progress_percent} w="100%" radius="xl" />
                {c.next_lesson_id && (
                  <Button fullWidth size="md" component={Link} to={`/lessons/${c.next_lesson_id}`} leftSection={<IconPlayerPlay size={16} />}>
                    {c.lessons_completed > 0 ? t('courses.continue') : t('courses.start')}
                  </Button>
                )}
                {c.certificate_id && (
                  <Button fullWidth variant="light" color="success" component={Link} to="/certificates" leftSection={<IconCertificate size={16} />}>
                    {t('courses.certificate')}
                  </Button>
                )}
                {!c.has_subscription && (
                  <Card withBorder={false} shadow="none" bg="var(--mantine-color-warning-light)" w="100%" padding="md">
                    <Stack gap="xs" align="center">
                      <IconCrown color="var(--mantine-color-warning-7)" />
                      <Text size="sm">{t('course.subBanner')}</Text>
                      <Button size="xs" color="warning" component={Link} to="/pricing">
                        {t('nav.getPro')}
                      </Button>
                    </Stack>
                  </Card>
                )}
              </Stack>
            </Card>
          </Grid.Col>
        </Grid>
      </Stack>
    </Container>
  )
}
