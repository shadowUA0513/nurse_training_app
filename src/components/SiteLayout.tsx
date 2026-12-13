import { Avatar, Box, Burger, Button, Container, Divider, Drawer, Group, Menu, NavLink, SimpleGrid, Stack, Text, UnstyledButton } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { IconCertificate, IconCreditCard, IconLogout, IconUser } from '@tabler/icons-react'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, NavLink as RouterNavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { authApi } from '../api'
import { useAuth, useIsAuthed } from '../store/auth'
import LanguageSwitch from './LanguageSwitch'
import ColorSchemeToggle from './ColorSchemeToggle'
import Logo from './Logo'
import classes from './SiteLayout.module.css'

export default function SiteLayout() {
  const { t } = useTranslation()
  const [opened, { toggle, close }] = useDisclosure()
  const authed = useIsAuthed()
  const user = useAuth((s) => s.user)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const qc = useQueryClient()

  const links = [
    { to: '/', label: t('nav.home'), end: true },
    { to: '/courses', label: t('nav.courses') },
    { to: '/pricing', label: t('nav.pricing') },
  ]
  const footerLinks = [...links, { to: '/verify', label: t('nav.verify') }]

  const logout = async () => {
    const { refreshToken, clear } = useAuth.getState()
    if (refreshToken) await authApi.logout(refreshToken).catch(() => undefined)
    clear()
    qc.clear()
    navigate('/')
  }

  return (
    <>
      <header className={classes.header}>
        <Container size={1200} h="100%">
          <Group h="100%" justify="space-between" wrap="nowrap">
            <Group gap={32} wrap="nowrap" h="100%">
              <Logo />
              <Group gap={0} h="100%" visibleFrom="md" wrap="nowrap">
                {links.map((l) => (
                  <RouterNavLink
                    key={l.to}
                    to={l.to}
                    end={l.end}
                    className={classes.navLink}
                    {...{ 'data-active': (l.end ? pathname === l.to : pathname.startsWith(l.to)) || undefined }}
                  >
                    {l.label}
                  </RouterNavLink>
                ))}
              </Group>
            </Group>

            <Group gap="sm" wrap="nowrap">
              <Box visibleFrom="sm">
                <LanguageSwitch />
              </Box>
              <Box visibleFrom="sm">
                <ColorSchemeToggle />
              </Box>
              {authed && user ? (
                <Menu position="bottom-end" width={230} shadow="md">
                  <Menu.Target>
                    <UnstyledButton className={classes.userButton}>
                      <Group gap={10} wrap="nowrap">
                        <Avatar size={34} radius="xl" color="brand" variant="filled">
                          {(user.name || user.phone).slice(0, 1).toUpperCase()}
                        </Avatar>
                        <Text size="sm" fw={600} visibleFrom="lg" maw={160} truncate>
                          {user.name}
                        </Text>
                      </Group>
                    </UnstyledButton>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Label>{user.phone}</Menu.Label>
                    <Menu.Item leftSection={<IconUser size={16} />} component={Link} to="/profile">
                      {t('nav.profile')}
                    </Menu.Item>
                    <Menu.Item leftSection={<IconCertificate size={16} />} component={Link} to="/certificates">
                      {t('nav.certificates')}
                    </Menu.Item>
                    <Menu.Item leftSection={<IconCreditCard size={16} />} component={Link} to="/pricing">
                      {t('nav.payments')}
                    </Menu.Item>
                    <Menu.Divider />
                    <Menu.Item color="error" leftSection={<IconLogout size={16} />} onClick={logout}>
                      {t('nav.logout')}
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              ) : (
                <Group gap="xs" wrap="nowrap">
                  <Button variant="subtle" color="gray" component={Link} to="/login" visibleFrom="xs">
                    {t('nav.login')}
                  </Button>
                  <Button component={Link} to="/register">
                    {t('nav.register')}
                  </Button>
                </Group>
              )}
              {authed && (
                <Link to="/pricing" className={classes.proLink}>
                  {t('nav.getPro')}
                </Link>
              )}
              <Burger opened={opened} onClick={toggle} hiddenFrom="md" size="sm" />
            </Group>
          </Group>
        </Container>
      </header>

      <Drawer opened={opened} onClose={close} size="xs" title={<Logo />} hiddenFrom="md">
        <Stack gap={4}>
          {links.map((l) => (
            <NavLink
              key={l.to}
              component={Link}
              to={l.to}
              label={l.label}
              onClick={close}
              active={l.end ? pathname === l.to : pathname.startsWith(l.to)}
              
            />
          ))}
          {!authed && (
            <NavLink component={Link} to="/login" label={t('nav.login')} onClick={close}  />
          )}
          <Divider my="sm" />
          <Group justify="space-between">
            <LanguageSwitch size="sm" />
            <ColorSchemeToggle />
          </Group>
        </Stack>
      </Drawer>

      <main className={classes.main}>
        <Outlet />
      </main>

      <footer className={classes.footer}>
        <Container size={1200}>
          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="xl">
            <Stack gap="sm">
              <Logo />
              <Text size="sm" maw={320} lh={1.6}>
                {t('home.footerText')}
              </Text>
            </Stack>
            <div>
              <div className={classes.footerTitle}>{t('home.footerLinks')}</div>
              {footerLinks.map((l) => (
                <Link key={l.to} to={l.to} className={classes.footerLink}>
                  {l.label}
                </Link>
              ))}
            </div>
            <div>
              <div className={classes.footerTitle}>{t('nav.profile')}</div>
              {authed ? (
                <>
                  <Link to="/profile" className={classes.footerLink}>
                    {t('nav.profile')}
                  </Link>
                  <Link to="/certificates" className={classes.footerLink}>
                    {t('nav.certificates')}
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/login" className={classes.footerLink}>
                    {t('nav.login')}
                  </Link>
                  <Link to="/register" className={classes.footerLink}>
                    {t('nav.register')}
                  </Link>
                </>
              )}
            </div>
          </SimpleGrid>
          <div className={classes.colophon}>
            <span>© {new Date().getFullYear()} Hamshira+</span>
            <span>RU · UZ</span>
          </div>
        </Container>
      </footer>
    </>
  )
}
