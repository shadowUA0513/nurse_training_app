import { useState } from 'react'
import { Alert, Anchor, Button, PasswordInput, Stack, Text, Title } from '@mantine/core'
import { IconArrowRight, IconLock } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { authApi } from '../../api'
import PhoneInput from '../../components/PhoneInput'
import { useApiError } from '../../hooks/useApiError'
import { setLanguage } from '../../i18n'
import { toApiPhone } from '../../lib/format'
import { useAuth } from '../../store/auth'
import AuthLayout from './AuthLayout'

export default function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/courses'
  const setTokens = useAuth((s) => s.setTokens)
  const { message } = useApiError()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [touched, setTouched] = useState(false)

  const login = useMutation({
    mutationFn: () => authApi.login(toApiPhone(phone), password),
    onSuccess: async (res) => {
      setTokens(res)
      await setLanguage(res.user.language)
      navigate(next, { replace: true })
    },
  })

  const phoneErr = touched && phone.length !== 9 ? t('auth.phoneInvalid') : null

  return (
    <AuthLayout>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          setTouched(true)
          if (phone.length === 9 && password) login.mutate()
        }}
      >
        <Stack gap={22}>
          <div>
            <Title order={1} fz={32}>
              {t('auth.loginTitle')}
            </Title>
            <Text c="dimmed" mt={6}>
              {t('auth.loginSubtitle')}
            </Text>
          </div>
          <PhoneInput size="lg" label={t('auth.phone')} value={phone} onChange={setPhone} error={phoneErr} autoFocus />
          <PasswordInput
            size="lg"
            label={t('auth.password')}
            leftSection={<IconLock size={18} />}
            value={password}
            onChange={(e) => setPassword(e.currentTarget.value)}
            autoComplete="current-password"
          />
          {login.error && (
            <Alert color="error" variant="light">
              {message(login.error)}
            </Alert>
          )}
          <Button type="submit" size="lg" fullWidth loading={login.isPending} rightSection={<IconArrowRight size={18} />}>
            {t('auth.loginBtn')}
          </Button>
          <Text ta="center" size="sm" c="dimmed">
            {t('auth.noAccount')}{' '}
            <Anchor component={Link} to={`/register${params.get('next') ? `?next=${encodeURIComponent(next)}` : ''}`} fw={600}>
              {t('nav.register')}
            </Anchor>
          </Text>
        </Stack>
      </form>
    </AuthLayout>
  )
}
