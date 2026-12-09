import { Group } from '@mantine/core'
import { useTranslation } from 'react-i18next'
import ColorSchemeToggle from '../../components/ColorSchemeToggle'
import LanguageSwitch from '../../components/LanguageSwitch'
import Logo from '../../components/Logo'
import classes from './AuthLayout.module.css'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation()
  const features = [t('auth.f1'), t('auth.f2'), t('auth.f3'), t('auth.f4')]
  return (
    <div className={classes.root}>
      <aside className={classes.brand}>
        <Logo />
        <div>
          <div className={classes.eyebrow}>{t('auth.eyebrow')}</div>
          <h1 className={classes.headline}>{t('auth.heroTitle')}</h1>
          <p className={classes.lead}>{t('auth.heroText')}</p>
          <ol className={classes.features}>
            {features.map((f, i) => (
              <li key={f}>
                <span className={classes.num}>{String(i + 1).padStart(2, '0')}</span>
                {f}
              </li>
            ))}
          </ol>
        </div>
        <div className={classes.bottom}>
          <span className={classes.note}>{t('home.hint')}</span>
          <span className={classes.footer}>© {new Date().getFullYear()} MedSestra Academy</span>
        </div>
      </aside>
      <main className={classes.formSide}>
        <Group justify="space-between">
          <span className={classes.mobileLogo}>
            <Logo />
          </span>
          <Group gap="xs" ml="auto">
            <LanguageSwitch size="sm" />
            <ColorSchemeToggle />
          </Group>
        </Group>
        <div className={classes.formWrap}>{children}</div>
      </main>
    </div>
  )
}
