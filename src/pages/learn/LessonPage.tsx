import { useState } from 'react'
import { Anchor, Badge, Breadcrumbs, Button, Card, Center, Container, Grid, Group, Stack, Text, ThemeIcon, Title } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import {
  IconArrowLeft,
  IconArrowRight,
  IconBook,
  IconCheck,
  IconClipboardCheck,
  IconCrown,
  IconLock,
  IconVideo,
} from '@tabler/icons-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { catalogApi } from '../../api'
import { errorCode, errorDetails } from '../../api/client'
import type { Lang, LearningResult } from '../../api/types'
import BunnyPlayer from '../../components/BunnyPlayer'
import QueryState from '../../components/QueryState'
import { useApiError } from '../../hooks/useApiError'
import { useL10n } from '../../hooks/useL10n'

function Blocked({ kind, blockingId }: { kind: 'paywall' | 'locked'; blockingId?: string }) {
  const { t } = useTranslation()
  return (
    <Container size={640} py={80}>
      <Card padding={40} ta="center">
        <Stack align="center" gap="md">
          <ThemeIcon size={72} radius="xl" variant="light" color={kind === 'paywall' ? 'warning' : 'gray'}>
            {kind === 'paywall' ? <IconCrown size={36} /> : <IconLock size={36} />}
          </ThemeIcon>
          <Title order={2}>{kind === 'paywall' ? t('lesson.paywallTitle') : t('lesson.lockedTitle')}</Title>
          <Text c="dimmed" maw={420}>
            {kind === 'paywall' ? t('lesson.paywallText') : t('lesson.lockedText')}
          </Text>
          <Group mt="sm">
            {kind === 'paywall' ? (
              <Button size="md" color="warning" leftSection={<IconCrown size={16} />} component={Link} to="/pricing">
                {t('nav.getPro')}
              </Button>
            ) : (
              blockingId && (
                <Button size="md" component={Link} to={`/lessons/${blockingId}`}>
                  {t('lesson.goBlocking')}
                </Button>
              )
            )}
            <Button size="md" variant="default" component={Link} to="/courses">
              {t('nav.courses')}
            </Button>
          </Group>
        </Stack>
      </Card>
    </Container>
  )
}

export default function LessonPage() {
  const id = useParams().id!
  return <LessonView key={id} id={id} />
}

function LessonView({ id }: { id: string }) {
  const { t } = useTranslation()
  const { l, lang: uiLang } = useL10n()
  const { notify } = useApiError()
  const qc = useQueryClient()
  const q = useQuery({ queryKey: ['lesson', id], queryFn: () => catalogApi.lesson(id), retry: false })
  const course = useQuery({
    queryKey: ['course', q.data?.course_id],
    queryFn: () => catalogApi.course(q.data!.course_id),
    enabled: !!q.data,
  })
  const [videoLang, setVideoLang] = useState<Lang | null>(null)
  const [livePct, setLivePct] = useState<number | null>(null)

  const refresh = () => ['lesson', 'course', 'courses'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
  const announce = (r: LearningResult) => {
    if (r.course_completed) notifications.show({ color: 'success', icon: <IconCheck />, message: t('test.courseCompleted') })
    else if (r.lesson_completed) notifications.show({ color: 'success', icon: <IconCheck />, message: t('lesson.lessonDone') })
  }
  const complete = useMutation({
    mutationFn: () => catalogApi.complete(id),
    onSuccess: (r) => {
      announce(r)
      refresh()
    },
    onError: notify,
  })

  if (q.error) {
    const code = errorCode(q.error)
    if (code === 'SUBSCRIPTION_REQUIRED') return <Blocked kind="paywall" />
    if (code === 'LESSON_LOCKED') return <Blocked kind="locked" blockingId={errorDetails(q.error).blocking_lesson_id as string | undefined} />
  }
  if (!q.data) {
    return (
      <Container size={1200} py={40}>
        <QueryState error={q.error} onRetry={q.refetch} />
      </Container>
    )
  }

  const lesson = q.data
  const lang: Lang = videoLang ?? (lesson.video_langs.includes(uiLang) ? uiLang : (lesson.video_langs[0] ?? uiLang))
  const basePct = lesson.duration_sec ? Math.min(100, (lesson.watched_sec / lesson.duration_sec) * 100) : 0
  const watchedPct = lesson.video_watched ? 100 : Math.max(basePct, livePct ?? 0)
  const lessonIndex =
    course.data?.modules.flatMap((m) => m.lessons).findIndex((x) => x.id === lesson.id) ?? -1

  return (
    <Container size={1200} py={32}>
      <Stack gap="lg">
        <Breadcrumbs>
          <Anchor component={Link} to="/courses" size="sm">
            {t('nav.courses')}
          </Anchor>
          {course.data && (
            <Anchor component={Link} to={`/courses/${course.data.id}`} size="sm">
              {l(course.data.title)}
            </Anchor>
          )}
          <Text size="sm" truncate maw={260}>
            {l(lesson.title)}
          </Text>
        </Breadcrumbs>

        <Group justify="space-between" align="flex-end">
          <div>
            {lessonIndex >= 0 && (
              <Text size="sm" c="brand" fw={700}>
                #{lessonIndex + 1}
              </Text>
            )}
            <Title order={1} fz={{ base: 26, sm: 32 }}>
              {l(lesson.title)}
            </Title>
          </div>
          <Group gap="xs">
            {lesson.is_free && (
              <Badge color="brand" variant="light" size="lg">
                {t('course.free')}
              </Badge>
            )}
            {lesson.completed && (
              <Badge color="success" size="lg" leftSection={<IconCheck size={14} />}>
                {t('lesson.completed')}
              </Badge>
            )}
          </Group>
        </Group>

        <Grid gap="lg">
          <Grid.Col span={{ base: 12, lg: 8 }}>
            <Stack gap="lg">
              {lesson.video_langs.length > 0 && (
                <Card padding="lg">
                  <Group gap="xs" mb="md">
                    <IconVideo size={20} color="var(--mantine-color-brand-filled)" />
                    <Text fw={700}>{t('lesson.video')}</Text>
                  </Group>
                  <BunnyPlayer
                    lessonId={id}
                    langs={lesson.video_langs}
                    lang={lang}
                    onLangChange={setVideoLang}
                    watchedPct={watchedPct}
                    onProgress={(p) => {
                      setLivePct(p.watched_percent)
                      if (p.video_watched !== lesson.video_watched || p.lesson_completed) {
                        announce(p)
                        refresh()
                      }
                    }}
                  />
                </Card>
              )}

              {l(lesson.lecture_text) && (
                <Card padding="xl">
                  <Group gap="xs" mb="md">
                    <IconBook size={20} color="var(--mantine-color-brand-filled)" />
                    <Text fw={700}>{t('lesson.lecture')}</Text>
                  </Group>
                  <Text className="lecture" size="md">
                    {l(lesson.lecture_text)}
                  </Text>
                  {lesson.can_mark_read && !lesson.completed && (
                    <Button mt="xl" size="md" leftSection={<IconCheck size={16} />} loading={complete.isPending} onClick={() => complete.mutate()}>
                      {t('lesson.markRead')}
                    </Button>
                  )}
                </Card>
              )}
            </Stack>
          </Grid.Col>

          <Grid.Col span={{ base: 12, lg: 4 }}>
            <Stack gap="lg" style={{ position: 'sticky', top: 88 }}>
              {lesson.has_test && (
                <Card padding="lg">
                  <Stack gap="md">
                    <Group wrap="nowrap">
                      <ThemeIcon size={44} radius="md" variant="light" color={lesson.test_passed ? 'success' : 'brand'}>
                        <IconClipboardCheck size={24} />
                      </ThemeIcon>
                      <div>
                        <Text fw={700}>{t('lesson.test')}</Text>
                        <Text size="sm" c="dimmed">
                          {t('lesson.testDesc', { n: lesson.question_count, pass: lesson.test_pass_percent })}
                        </Text>
                      </div>
                    </Group>
                    {lesson.test_passed && (
                      <Badge color="success" variant="light" size="lg" leftSection={<IconCheck size={14} />}>
                        {t('lesson.testPassed')}
                      </Badge>
                    )}
                    {lesson.test_unlocked ? (
                      <Button size="md" fullWidth variant={lesson.test_passed ? 'light' : 'filled'} component={Link} to={`/lessons/${id}/test`}>
                        {lesson.test_passed ? t('lesson.retakeTest') : t('lesson.startTest')}
                      </Button>
                    ) : (
                      <Card withBorder={false} shadow="none" bg="var(--mantine-color-default-hover)" padding="sm">
                        <Group gap="xs" wrap="nowrap">
                          <IconLock size={16} color="var(--mantine-color-dimmed)" />
                          <Text size="sm" c="dimmed">
                            {t('lesson.watchToUnlock')}
                          </Text>
                        </Group>
                      </Card>
                    )}
                  </Stack>
                </Card>
              )}
              <Group grow>
                {lesson.prev_lesson_id && (
                  <Button variant="default" leftSection={<IconArrowLeft size={16} />} component={Link} to={`/lessons/${lesson.prev_lesson_id}`}>
                    {t('lesson.prev')}
                  </Button>
                )}
                {lesson.next_lesson_id && (
                  <Button
                    variant={lesson.completed ? 'filled' : 'default'}
                    rightSection={<IconArrowRight size={16} />}
                    component={Link}
                    to={`/lessons/${lesson.next_lesson_id}`}
                    disabled={!lesson.completed}
                  >
                    {t('lesson.next')}
                  </Button>
                )}
              </Group>
            </Stack>
          </Grid.Col>
        </Grid>
        {lesson.video_langs.length === 0 && !l(lesson.lecture_text) && (
          <Center py="xl">
            <Text c="dimmed">{t('lesson.noVideo')}</Text>
          </Center>
        )}
      </Stack>
    </Container>
  )
}
