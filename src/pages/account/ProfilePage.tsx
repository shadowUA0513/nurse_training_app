import { useState } from 'react'
import { Button, Card, Container, Grid, PasswordInput, SegmentedControl, Stack, Text, TextInput, Title } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../../api'
import type { Lang } from '../../api/types'
import { useApiError } from '../../hooks/useApiError'
import { setLanguage } from '../../i18n'
import { useAuth } from '../../store/auth'

export default function ProfilePage() {
  const { t } = useTranslation()
  const { notify } = useApiError()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const user = useAuth((s) => s.user)!
  const setUser = useAuth((s) => s.setUser)
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email ?? '')
  const [language, setLang] = useState<Lang>(user.language)
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')

  const save = useMutation({
    mutationFn: () => authApi.updateMe({ name: name.trim(), email: email.trim() || undefined, language }),
    onSuccess: async (u) => {
      setUser(u)
      await setLanguage(u.language)
      notifications.show({ color: 'success', message: t('common.saved') })
    },
    onError: notify,
  })
  const changePw = useMutation({
    mutationFn: () => authApi.changePassword(current, next),
    // The API ends all sessions: log in again with the new password.
    onSuccess: () => {
      notifications.show({ color: 'success', message: t('profile.changed') })
      useAuth.getState().clear()
      qc.clear()
      navigate('/login')
    },
    onError: notify,
  })

  return (
    <Container size={960} py={40}>
      <Stack gap="xl">
        <Title order={1}>{t('profile.title')}</Title>
        <Grid gap="lg">
          <Grid.Col span={{ base: 12, md: 7 }}>
            <Card padding="xl">
              <Stack>
                <Text fw={700} size="lg">
                  {t('profile.personal')}
                </Text>
                <TextInput label={t('auth.phone')} value={user.phone} disabled />
                <TextInput label={t('auth.name')} value={name} onChange={(e) => setName(e.currentTarget.value)} />
                <TextInput label={t('profile.email')} type="email" value={email} onChange={(e) => setEmail(e.currentTarget.value)} />
                <div>
                  <Text size="sm" fw={500} mb={6}>
                    {t('profile.language')}
                  </Text>
                  <SegmentedControl
                    value={language}
                    onChange={(v) => setLang(v as Lang)}
                    data={[
                      { value: 'uz', label: 'O‘zbekcha' },
                      { value: 'ru', label: 'Русский' },
                    ]}
                  />
                </div>
                <Button mt="sm" style={{ alignSelf: 'flex-start' }} loading={save.isPending} disabled={!name.trim()} onClick={() => save.mutate()}>
                  {t('common.save')}
                </Button>
              </Stack>
            </Card>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 5 }}>
            <Card padding="xl">
              <Stack>
                <Text fw={700} size="lg">
                  {t('profile.password')}
                </Text>
                <PasswordInput label={t('profile.current')} value={current} onChange={(e) => setCurrent(e.currentTarget.value)} autoComplete="current-password" />
                <PasswordInput
                  label={t('profile.new')}
                  value={next}
                  onChange={(e) => setNext(e.currentTarget.value)}
                  error={next && next.length < 6 ? t('auth.passwordMin') : null}
                  autoComplete="new-password"
                />
                <Button
                  mt="sm"
                  variant="light"
                  style={{ alignSelf: 'flex-start' }}
                  loading={changePw.isPending}
                  disabled={!current || next.length < 6}
                  onClick={() => changePw.mutate()}
                >
                  {t('profile.change')}
                </Button>
              </Stack>
            </Card>
          </Grid.Col>
        </Grid>
      </Stack>
    </Container>
  )
}
