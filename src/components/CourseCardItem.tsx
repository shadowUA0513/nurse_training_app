import { Badge, Button, Card, Group, Progress, Stack, Text } from '@mantine/core'
import { IconArrowRight } from '@tabler/icons-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import type { CourseCard } from '../api/types'
import { useL10n } from '../hooks/useL10n'

export default function CourseCardItem({ course }: { course: CourseCard }) {
  const { t } = useTranslation()
  const { l } = useL10n()
  const done = course.lessons_total > 0 && course.lessons_completed >= course.lessons_total
  return (
    <Card className="lift" padding="xl">
      <Stack h="100%" justify="space-between" gap="lg">
        <Stack gap="sm">
          <Group justify="space-between">
            <Text size="sm" c="dimmed" fw={500}>
              {t('courses.lessonsDone', { done: course.lessons_completed, total: course.lessons_total })}
            </Text>
            {done && (
              <Badge color="success" variant="light">
                {t('courses.completed')}
              </Badge>
            )}
          </Group>
          <Text fw={700} fz={20} lh={1.3} style={{ letterSpacing: '-0.01em' }}>
            {l(course.title)}
          </Text>
          <Text size="sm" c="dimmed" lineClamp={3} lh={1.6}>
            {l(course.description)}
          </Text>
        </Stack>
        <Stack gap={12}>
          <Group gap="sm" wrap="nowrap">
            <Progress value={course.progress_percent} size="sm" radius="xl" color={done ? 'success' : 'brand'} style={{ flex: 1 }} />
            <Text size="sm" fw={600}>
              {course.progress_percent}%
            </Text>
          </Group>
          <Button
            component={Link}
            to={`/courses/${course.id}`}
            variant={course.lessons_completed > 0 ? 'filled' : 'light'}
            rightSection={<IconArrowRight size={16} />}
          >
            {course.lessons_completed > 0 ? t('courses.continue') : t('courses.start')}
          </Button>
        </Stack>
      </Stack>
    </Card>
  )
}
