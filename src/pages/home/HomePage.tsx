import { useState } from 'react'
import { Accordion, Badge, Button, Container, Grid, Group, SimpleGrid, Text } from '@mantine/core'
import {
  IconArrowRight,
  IconCertificate,
  IconCheck,
  IconDeviceMobile,
  IconLanguage,
  IconListCheck,
  IconListNumbers,
  IconPlayerPlay,
  IconX,
} from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { billingApi, catalogApi } from '../../api'
import CourseCardItem from '../../components/CourseCardItem'
import PlanCard from '../../components/PlanCard'
import { useIsAuthed } from '../../store/auth'
import classes from './HomePage.module.css'

const featureIcons = [IconPlayerPlay, IconListCheck, IconListNumbers, IconLanguage, IconDeviceMobile, IconCertificate]

/** Sample exam question you can answer right on the landing page. */
function Ticket() {
  const { t } = useTranslation()
  const [picked, setPicked] = useState<number | null>(null)
  const options = t('home.tryOptions', { returnObjects: true }) as string[]
  const correct = 1
  const answered = picked !== null
  return (
    <div className={classes.ticket}>
      <div className={classes.ticketHead}>
        <span>{t('home.ticket')}</span>
        <Badge color="coral" variant="light">
          {t('home.tiles.freeBadge')}
        </Badge>
      </div>
      <p className={classes.ticketQ}>{t('home.tryQuestion')}</p>
      <div className={classes.answers}>
        {options.map((o, i) => {
          const right = answered && i === correct
          const wrong = answered && i === picked && i !== correct
          return (
            <button
              key={o}
              type="button"
              className={classes.answer}
              disabled={answered}
              data-right={right || undefined}
              data-wrong={wrong || undefined}
              onClick={() => setPicked(i)}
            >
              <span className={classes.answerKey}>F{i + 1}</span>
              <span style={{ flex: 1 }}>{o}</span>
              {right && <IconCheck size={18} stroke={2.5} />}
              {wrong && <IconX size={18} stroke={2.5} />}
            </button>
          )
        })}
      </div>
      <div className={classes.verdict} data-state={!answered ? undefined : picked === correct ? 'right' : 'wrong'}>
        {!answered ? t('home.tryChoose') : picked === correct ? t('home.tryRight') : t('home.tryWrong')}
      </div>
      {answered && (
        <Button mt="md" fullWidth variant="light" component={Link} to="/register" rightSection={<IconArrowRight size={16} />}>
          {t('home.tryMore')}
        </Button>
      )}
    </div>
  )
}

export default function HomePage() {
  const { t } = useTranslation()
  const authed = useIsAuthed()
  const plans = useQuery({ queryKey: ['plans'], queryFn: billingApi.plans })
  const courses = useQuery({ queryKey: ['courses'], queryFn: catalogApi.courses, enabled: authed })

  const features = t('home.features', { returnObjects: true }) as { title: string; text: string }[]
  const steps = t('home.steps', { returnObjects: true }) as { title: string; text: string }[]
  const faq = t('home.faq', { returnObjects: true }) as { q: string; a: string }[]
  const meta = t('home.meta', { returnObjects: true }) as { k: string; v: string }[]
  const startTo = authed ? '/courses' : '/register'

  const quick = [
    { to: startTo, label: t('home.tiles.free'), badge: t('home.tiles.freeBadge') },
    { to: '/courses', label: t('home.tiles.courses') },
    { to: '/certificates', label: t('home.tiles.certificate') },
    { to: '/verify', label: t('home.tiles.verify') },
  ]

  return (
    <>
      {/* ---------- hero ---------- */}
      <section className={classes.hero}>
        <Container size={1160}>
          <Grid gap={64} align="center">
            <Grid.Col span={{ base: 12, md: 7 }}>
              <h1 className={classes.title}>
                {t('home.titleLead')} <span className={classes.accent}>{t('home.titleMark')}</span> {t('home.titleTail')}
              </h1>
              <p className={classes.lead}>{t('home.subtitle')}</p>
              <Group mt={32} gap="sm">
                <Button size="lg" component={Link} to={startTo} rightSection={<IconArrowRight size={18} />}>
                  {authed ? t('home.ctaContinue') : t('home.ctaStart')}
                </Button>
                <Button size="lg" variant="default" component={Link} to="/pricing">
                  {t('home.ctaPricing')}
                </Button>
              </Group>
              {!authed && (
                <Text size="sm" c="dimmed" mt={14}>
                  {t('home.hint')}
                </Text>
              )}
              <dl className={classes.meta}>
                {meta.map((m) => (
                  <div key={m.k}>
                    <dt>{m.k}</dt>
                    <dd>{m.v}</dd>
                  </div>
                ))}
              </dl>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 5 }}>
              <div className={classes.stage}>
                <Ticket />
              </div>
            </Grid.Col>
          </Grid>
        </Container>
      </section>

      {/* ---------- quick links ---------- */}
      <Container size={1160}>
        <div className={classes.quick}>
          {quick.map((q) => (
            <Link key={q.label} to={q.to} className={classes.quickItem}>
              <span className={classes.quickLabel}>{q.label}</span>
              {q.badge && (
                <Badge color="coral" variant="light" size="sm">
                  {q.badge}
                </Badge>
              )}
              <IconArrowRight size={18} className={classes.quickArrow} />
            </Link>
          ))}
        </div>
      </Container>

      {authed && courses.data && courses.data.length > 0 && (
        <section className={classes.section}>
          <Container size={1160}>
            <div className={classes.sectionHead}>
              <h2 className={classes.h2}>{t('courses.title')}</h2>
              <Button variant="subtle" component={Link} to="/courses" rightSection={<IconArrowRight size={16} />}>
                {t('nav.courses')}
              </Button>
            </div>
            <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
              {courses.data.slice(0, 3).map((c) => (
                <CourseCardItem key={c.id} course={c} />
              ))}
            </SimpleGrid>
          </Container>
        </section>
      )}

      {/* ---------- why ---------- */}
      <section className={classes.section}>
        <Container size={1160}>
          <Grid gap={56}>
            <Grid.Col span={{ base: 12, md: 4 }}>
              <h2 className={classes.h2}>{t('home.featuresTitle')}</h2>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 8 }}>
              <div className={classes.features}>
                {features.map((f, i) => {
                  const Icon = featureIcons[i % featureIcons.length]
                  return (
                  <div key={f.title} className={classes.feature}>
                    <Icon size={26} stroke={1.7} className={classes.featureIcon} />
                    <h3 className={classes.featureTitle}>{f.title}</h3>
                    <p className={classes.featureText}>{f.text}</p>
                  </div>
                  )
                })}
              </div>
            </Grid.Col>
          </Grid>
        </Container>
      </section>

      {/* ---------- how it works ---------- */}
      <section className={`${classes.section} ${classes.how}`}>
        <Container size={1160}>
          <h2 className={classes.h2} style={{ marginBottom: 32 }}>
            {t('home.howTitle')}
          </h2>
          <div className={classes.steps}>
            {steps.map((s, i) => (
              <div key={s.title} className={classes.step}>
                <span className={classes.stepNum}>{i + 1}.</span>
                <h3 className={classes.featureTitle}>{s.title}</h3>
                <p className={classes.featureText}>{s.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------- plans ---------- */}
      {plans.data && plans.data.length > 0 && (
        <section className={classes.section}>
          <Container size={1160}>
            <Grid gap={56} align="center">
              <Grid.Col span={{ base: 12, md: 5 }}>
                <h2 className={classes.h2}>{t('pricing.title')}</h2>
                <p className={classes.sideText}>{t('pricing.subtitle')}</p>
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 7 }}>
                <SimpleGrid cols={{ base: 1, sm: Math.min(2, plans.data.length) }} spacing="lg" maw={plans.data.length === 1 ? 440 : undefined}>
                  {plans.data.map((p, i) => (
                    <PlanCard key={p.id} plan={p} highlight={i === 0}>
                      <Button fullWidth size="md" component={Link} to="/pricing">
                        {t('pricing.buy')}
                      </Button>
                    </PlanCard>
                  ))}
                </SimpleGrid>
              </Grid.Col>
            </Grid>
          </Container>
        </section>
      )}

      {/* ---------- faq ---------- */}
      <section className={`${classes.section} ${classes.how}`}>
        <Container size={1160}>
          <Grid gap={56}>
            <Grid.Col span={{ base: 12, md: 4 }}>
              <h2 className={classes.h2}>{t('home.faqTitle')}</h2>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 8 }}>
              <Accordion variant="separated" radius="md">
                {faq.map((f) => (
                  <Accordion.Item key={f.q} value={f.q} className={classes.faqItem}>
                    <Accordion.Control>
                      <Text fw={600}>{f.q}</Text>
                    </Accordion.Control>
                    <Accordion.Panel>
                      <Text c="dimmed" lh={1.7}>
                        {f.a}
                      </Text>
                    </Accordion.Panel>
                  </Accordion.Item>
                ))}
              </Accordion>
            </Grid.Col>
          </Grid>
        </Container>
      </section>

      {/* ---------- closing ---------- */}
      <section className={classes.section}>
        <Container size={1160}>
          <div className={classes.cta}>
            <div>
              <h2 className={classes.ctaTitle}>{t('home.badge')}</h2>
              <p className={classes.ctaText}>{t('home.proText')}</p>
            </div>
            <Button size="lg" variant="white" color="brand" component={Link} to={startTo} rightSection={<IconArrowRight size={18} />}>
              {authed ? t('home.ctaContinue') : t('home.ctaStart')}
            </Button>
          </div>
        </Container>
      </section>
    </>
  )
}
