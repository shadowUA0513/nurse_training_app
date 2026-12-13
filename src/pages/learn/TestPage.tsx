import { useEffect, useState } from 'react'
import {
  Alert,
  Anchor,
  Badge,
  Breadcrumbs,
  Button,
  Card,
  Checkbox,
  Container,
  Group,
  Progress,
  Radio,
  RingProgress,
  Stack,
  Text,
  ThemeIcon,
  Title,
  UnstyledButton,
} from '@mantine/core'
import { IconArrowLeft, IconArrowRight, IconCertificate, IconCheck, IconClock, IconRefresh, IconX } from '@tabler/icons-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { catalogApi } from '../../api'
import { errorCode } from '../../api/client'
import type { AttemptResult, QuestionView } from '../../api/types'
import QueryState from '../../components/QueryState'
import { useApiError } from '../../hooks/useApiError'
import { useL10n } from '../../hooks/useL10n'
import { fmtDateTime } from '../../lib/format'
import classes from './TestPage.module.css'

export default function TestPage() {
  const id = useParams().id!
  const [round, setRound] = useState(0)
  return <TestRunner key={`${id}-${round}`} lessonId={id} onRetake={() => setRound((r) => r + 1)} />
}

function TestRunner({ lessonId, onRetake }: { lessonId: string; onRetake: () => void }) {
  const { t } = useTranslation()
  const { l } = useL10n()
  const { message } = useApiError()
  const qc = useQueryClient()
  const test = useQuery({ queryKey: ['test', lessonId], queryFn: () => catalogApi.test(lessonId), gcTime: 0, retry: false })
  const lesson = useQuery({ queryKey: ['lesson', lessonId], queryFn: () => catalogApi.lesson(lessonId) })
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string[]>>({})
  const [result, setResult] = useState<AttemptResult | null>(null)

  // Exam-style keyboard: F1–F9 or 1–9 pick an answer, ← / → move between questions.
  useEffect(() => {
    const questions = test.data?.questions
    const q = questions?.[index]
    if (!questions || !q || result) return
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return
      const m = /^F?([1-9])$/.exec(e.key)
      if (m) {
        const option = q.options[Number(m[1]) - 1]
        if (!option) return
        e.preventDefault()
        setAnswers((a) => {
          const cur = a[q.id] ?? []
          const next =
            q.kind === 'multiple' ? (cur.includes(option.id) ? cur.filter((x) => x !== option.id) : [...cur, option.id]) : [option.id]
          return { ...a, [q.id]: next }
        })
      } else if (e.key === 'ArrowRight') {
        setIndex((i) => Math.min(i + 1, questions.length - 1))
      } else if (e.key === 'ArrowLeft') {
        setIndex((i) => Math.max(i - 1, 0))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [test.data, index, result])

  const submit = useMutation({
    mutationFn: () =>
      catalogApi.submit(
        lessonId,
        test.data!.questions.map((q) => ({ question_id: q.id, option_ids: answers[q.id] ?? [] })),
      ),
    onSuccess: (r) => {
      setResult(r)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      ;['lesson', 'course', 'courses'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
    },
  })

  const header = (
    <Breadcrumbs>
      <Anchor component={Link} to="/courses" size="sm">
        {t('nav.courses')}
      </Anchor>
      <Anchor component={Link} to={`/lessons/${lessonId}`} size="sm">
        {l(lesson.data?.title) || '…'}
      </Anchor>
      <Text size="sm">{t('lesson.test')}</Text>
    </Breadcrumbs>
  )

  if (!test.data) {
    const code = test.error ? errorCode(test.error) : null
    return (
      <Container size={760} py={40}>
        <Stack>
          {header}
          {code === 'TEST_LOCKED' || code === 'LESSON_LOCKED' || code === 'SUBSCRIPTION_REQUIRED' ? (
            <Alert color="warning" title={message(test.error)}>
              <Button mt="sm" size="xs" variant="light" component={Link} to={`/lessons/${lessonId}`} leftSection={<IconArrowLeft size={14} />}>
                {t('test.toLesson')}
              </Button>
            </Alert>
          ) : (
            <QueryState error={test.error} onRetry={test.refetch} />
          )}
        </Stack>
      </Container>
    )
  }

  const tv = test.data
  const waiting = !tv.passed && tv.attempts_left != null && tv.attempts_left <= 0 && tv.retry_at && new Date(tv.retry_at) > new Date()

  // ---------- result ----------
  if (result) {
    const byId = new Map(tv.questions.map((q) => [q.id, q]))
    return (
      <Container size={760} py={40}>
        <Stack gap="lg">
          {header}
          <Card padding="xl">
            <Stack align="center" ta="center" gap="sm">
              <RingProgress
                size={160}
                thickness={14}
                roundCaps
                sections={[{ value: result.score_percent, color: result.passed ? 'success' : 'error' }]}
                label={
                  <Text fw={600} fz={34} ta="center" ff="Literata, Georgia, serif">
                    {result.score_percent}%
                  </Text>
                }
              />
              <Title order={2} c={result.passed ? 'green.7' : 'error.7'}>
                {result.passed ? t('test.passed') : t('test.failed')}
              </Title>
              <Text>{t('test.score', { correct: result.correct_count, total: result.total_count })}</Text>
              <Text size="sm" c="dimmed">
                {t('test.passPercent', { n: result.pass_percent })}
              </Text>
              {!result.passed && (
                <Text size="sm" c="dimmed">
                  {result.attempts_left == null || result.attempts_left > 0
                    ? result.attempts_left != null && t('test.attemptsLeft', { n: result.attempts_left })
                    : result.retry_at && t('test.retryAt', { date: fmtDateTime(result.retry_at) })}
                </Text>
              )}
              {result.course_completed && (
                <Alert color="success" icon={<IconCertificate />} w="100%" ta="left" title={t('test.courseCompleted')}>
                  <Button size="xs" color="success" mt="xs" component={Link} to="/certificates">
                    {t('test.viewCertificate')}
                  </Button>
                </Alert>
              )}
              {result.lesson_completed && !result.course_completed && (
                <Alert color="success" icon={<IconCheck />} w="100%" ta="left">
                  {t('lesson.lessonDone')}
                </Alert>
              )}
              <Group mt="md" justify="center">
                {result.passed && lesson.data?.next_lesson_id && (
                  <Button size="md" rightSection={<IconArrowRight size={16} />} component={Link} to={`/lessons/${lesson.data.next_lesson_id}`}>
                    {t('test.nextLesson')}
                  </Button>
                )}
                {(result.passed || result.attempts_left == null || result.attempts_left > 0) && (
                  <Button size="md" variant={result.passed ? 'default' : 'filled'} leftSection={<IconRefresh size={16} />} onClick={onRetake}>
                    {t('test.retake')}
                  </Button>
                )}
                <Button size="md" variant="default" component={Link} to={`/lessons/${lessonId}`}>
                  {t('test.toLesson')}
                </Button>
              </Group>
            </Stack>
          </Card>

          {!result.results?.length && !result.passed && (
            <Alert color="brand" variant="light">
              {t('test.resultsHidden')}
            </Alert>
          )}

          <Stack gap="xs">
            {(result.results ?? []).map((r, i, all) => {
              const q = byId.get(r.question_id)
              return (
                <Card key={r.question_id} padding="md">
                  <Group wrap="nowrap" align="flex-start">
                    <ThemeIcon radius="xl" color={r.correct ? 'success' : 'error'} variant="light">
                      {r.correct ? <IconCheck size={16} /> : <IconX size={16} />}
                    </ThemeIcon>
                    <div>
                      <Text size="xs" c="dimmed">
                        {t('test.question', { n: i + 1, total: all.length })} · {r.correct ? t('test.correct') : t('test.wrong')}
                      </Text>
                      <Text fw={500}>{q ? l(q.text) : ''}</Text>
                    </div>
                  </Group>
                </Card>
              )
            })}
          </Stack>
        </Stack>
      </Container>
    )
  }

  // ---------- waiting for new attempts ----------
  if (waiting) {
    return (
      <Container size={760} py={40}>
        <Stack>
          {header}
          <Card padding="xl" ta="center">
            <Stack align="center">
              <ThemeIcon size={64} radius="xl" variant="light" color="warning">
                <IconClock size={32} />
              </ThemeIcon>
              <Title order={3}>{t('errors.TEST_ATTEMPTS_EXCEEDED')}</Title>
              <Text c="dimmed">{t('test.retryAt', { date: fmtDateTime(tv.retry_at) })}</Text>
              <Button variant="default" component={Link} to={`/lessons/${lessonId}`}>
                {t('test.toLesson')}
              </Button>
            </Stack>
          </Card>
        </Stack>
      </Container>
    )
  }

  // ---------- questions ----------
  const questions = tv.questions
  const q = questions[index]
  const answeredCount = questions.filter((x) => (answers[x.id] ?? []).length > 0).length
  const unanswered = questions.length - answeredCount
  const isLast = index === questions.length - 1
  const setAnswer = (question: QuestionView, ids: string[]) => setAnswers((a) => ({ ...a, [question.id]: ids }))
  const selected = answers[q.id] ?? []

  return (
    <Container size={760} py={40}>
      <Stack gap="lg">
        {header}
        <Group justify="space-between">
          <div>
            <Title order={2} fz={24}>
              {l(lesson.data?.title) || t('lesson.test')}
            </Title>
            <Text size="sm" c="dimmed">
              {t('test.passPercent', { n: tv.pass_percent })}
              {!tv.passed && tv.attempts_left != null && ` · ${t('test.attemptsLeft', { n: tv.attempts_left })}`}
            </Text>
          </div>
          {tv.passed && (
            <Badge color="success" variant="light" size="lg">
              {t('test.best', { n: tv.best_score })}
            </Badge>
          )}
        </Group>
        {tv.passed && (
          <Alert color="success" variant="light" p="sm">
            {t('test.practiceNote')}
          </Alert>
        )}

        <Group gap={6}>
          {questions.map((x, i) => (
            <UnstyledButton
              key={x.id}
              className={classes.dot}
              data-current={i === index || undefined}
              data-answered={(answers[x.id] ?? []).length > 0 || undefined}
              onClick={() => setIndex(i)}
            >
              {i + 1}
            </UnstyledButton>
          ))}
        </Group>
        <Progress value={(answeredCount / questions.length) * 100} radius="xl" size="sm" />

        <Card padding="xl">
          <Stack gap="lg">
            <div>
              <Text size="sm" c="dimmed" fw={600}>
                {t('test.question', { n: index + 1, total: questions.length })} · {q.kind === 'multiple' ? t('test.multiple') : t('test.single')}
              </Text>
              <Text fw={700} fz={20} mt={6} lh={1.4}>
                {l(q.text)}
              </Text>
            </div>
            {q.kind === 'multiple' ? (
              <Checkbox.Group value={selected} onChange={(v) => setAnswer(q, v)}>
                <Stack gap="sm">
                  {q.options.map((o, i) => (
                    <Checkbox.Card key={o.id} value={o.id} className={classes.option} radius="md">
                      <Group wrap="nowrap" gap="md">
                        <span className={classes.key}>F{i + 1}</span>
                        <Text style={{ flex: 1 }}>{l(o.text)}</Text>
                        <Checkbox.Indicator />
                      </Group>
                    </Checkbox.Card>
                  ))}
                </Stack>
              </Checkbox.Group>
            ) : (
              <Radio.Group value={selected[0] ?? null} onChange={(v) => setAnswer(q, [v])}>
                <Stack gap="sm">
                  {q.options.map((o, i) => (
                    <Radio.Card key={o.id} value={o.id} className={classes.option} radius="md">
                      <Group wrap="nowrap" gap="md">
                        <span className={classes.key}>F{i + 1}</span>
                        <Text style={{ flex: 1 }}>{l(o.text)}</Text>
                        <Radio.Indicator />
                      </Group>
                    </Radio.Card>
                  ))}
                </Stack>
              </Radio.Group>
            )}

            <Group justify="space-between">
              <Button variant="default" leftSection={<IconArrowLeft size={16} />} disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
                {t('test.prev')}
              </Button>
              {!isLast ? (
                <Button rightSection={<IconArrowRight size={16} />} onClick={() => setIndex((i) => i + 1)}>
                  {t('test.next')}
                </Button>
              ) : (
                <Button color="success" disabled={unanswered > 0} loading={submit.isPending} onClick={() => submit.mutate()}>
                  {t('test.submit')}
                </Button>
              )}
            </Group>
            {isLast && unanswered > 0 && (
              <Text size="sm" c="dimmed" ta="right">
                {t('test.unanswered', { n: unanswered })}
              </Text>
            )}
            {submit.error && <Alert color="error">{message(submit.error)}</Alert>}
            <Text size="xs" c="dimmed" visibleFrom="sm">
              {t('test.keysHint', { n: q.options.length })}
            </Text>
          </Stack>
        </Card>
      </Stack>
    </Container>
  )
}
