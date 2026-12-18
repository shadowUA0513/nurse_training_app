import { useState } from 'react'
import { Anchor, Badge, Breadcrumbs, Button, Card, Container, Grid, Group, Progress, RingProgress, Stack, Text, ThemeIcon, Title, UnstyledButton } from '@mantine/core'
import { IconCertificate, IconCheck, IconClipboardCheck, IconCrown, IconLock, IconPlayerPlay, IconVideo } from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { catalogApi } from '../../api'
import type { LessonCard, ModuleView } from '../../api/types'
import QueryState from '../../components/QueryState'
import { useL10n } from '../../hooks/useL10n'
import { fmtDuration } from '../../lib/format'
import classes from './CoursePage.module.css'

function LessonRow({ lesson, index, isNext }: { lesson: LessonCard; index: number; isNext: boolean }) {
  const { t } = useTranslation()
  const { l } = useL10n()
  const locked = lesson.status === 'locked' || lesson.requires_subscription
  const done = lesson.status === 'completed'
  const icon = done ? (
    <ThemeIcon color="success" radius="xl" size={32}>
      <IconCheck size={16} stroke={3} />
    </ThemeIcon>
  ) : locked ? (
    <ThemeIcon color="gray" variant="light" radius="xl" size={32}>
      {lesson.requires_subscription ? <IconCrown size={16} /> : <IconLock size={16} />}
    </ThemeIcon>
  ) : (
    <ThemeIcon radius="xl" size={32} variant={isNext ? 'filled' : 'light'}>
      <IconPlayerPlay size={14} />
    </ThemeIcon>
  )
  return (
    <Link to={`/lessons/${lesson.id}`} className={classes.lesson} data-next={isNext || undefined} data-locked={locked || undefined}>
      <span className={classes.lessonNum}>{index}</span>
      {icon}
      <div className={classes.lessonBody}>
        <Text fw={600} c={locked ? 'dimmed' : undefined} lh={1.35}>
          {l(lesson.title)}
        </Text>
        <Group gap={12} mt={3}>
          {lesson.has_video && (
            <Group gap={4} c="dimmed">
              <IconVideo size={14} />
              <Text size="xs">
                {lesson.duration_sec ? `${fmtDuration(lesson.duration_sec)} ${t('common.min')}` : t('course.video')}
              </Text>
            </Group>
          )}
          {lesson.has_test && (
            <Group gap={4} c={lesson.test_passed ? 'success.7' : 'dimmed'}>
              <IconClipboardCheck size={14} />
              <Text size="xs">{t('course.test')}</Text>
            </Group>
          )}
        </Group>
      </div>
      <Group gap={6} wrap="nowrap">
        {lesson.is_free && (
          <Badge color="coral" variant="light">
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
    </Link>
  )
}

function ModuleBlock({ module: m, number, firstIndex, nextLessonId }: { module: ModuleView; number: number; firstIndex: number; nextLessonId?: string }) {
  const { t } = useTranslation()
  const { l } = useL10n()
  const [open, setOpen] = useState(false)
  const done = m.lessons.filter((x) => x.status === 'completed').length
  const desc = l(m.description)
  return (
    <section className={classes.module}>
      <header className={classes.moduleHead}>
        <span className={classes.moduleNum}>{number}</span>
        <div style={{ minWidth: 0, flex: 1 }}>
          <Text size="sm" c="dimmed" fw={500}>
            {t('course.module', { n: number })} · {t('course.lessonsCount', { n: m.lessons.length })}
            {done > 0 && ` · ${done}/${m.lessons.length}`}
          </Text>
          <Title order={3} mt={2}>
            {l(m.title)}
          </Title>
          {desc && (
            <>
              <Text size="sm" c="dimmed" mt={8} lh={1.6} lineClamp={open ? undefined : 2}>
                {desc}
              </Text>
              {desc.length > 160 && (
                <UnstyledButton className={classes.more} onClick={() => setOpen((v) => !v)}>
                  {open ? t('course.less') : t('course.more')}
                </UnstyledButton>
              )}
            </>
          )}
        </div>
      </header>
      <div>
        {m.lessons.map((lesson, i) => (
          <LessonRow key={lesson.id} lesson={lesson} index={firstIndex + i} isNext={lesson.id === nextLessonId} />
        ))}
      </div>
    </section>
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
  // Lessons are numbered across the whole course: module 2 continues where module 1 ended.
  const starts = c.modules.map((_, i) => 1 + c.modules.slice(0, i).reduce((sum, m) => sum + m.lessons.length, 0))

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
                <ModuleBlock key={m.id} module={m} number={mi + 1} firstIndex={starts[mi]} nextLessonId={c.next_lesson_id} />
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
