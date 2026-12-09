import { Link } from 'react-router-dom'

export default function Logo({ inverted }: { inverted?: boolean }) {
  return (
    <Link to="/" style={{ textDecoration: 'none', color: inverted ? '#fff' : 'var(--mantine-color-text)', display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="9" fill="var(--mantine-color-brand-filled)" />
        <path d="M13.5 8h5v5.5H24v5h-5.5V24h-5v-5.5H8v-5h5.5z" fill="#fff" />
      </svg>
      <span style={{ fontWeight: 750, fontSize: 18, letterSpacing: '-0.02em', lineHeight: 1 }}>
        MedSestra <span style={{ fontWeight: 500, opacity: 0.7 }}>Academy</span>
      </span>
    </Link>
  )
}
