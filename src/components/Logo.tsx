import { Link } from 'react-router-dom'

export default function Logo({ inverted }: { inverted?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="Hamshira+"
      style={{
        textDecoration: 'none',
        color: inverted ? '#fff' : 'var(--mantine-color-text)',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
      }}
    >
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="7" fill="var(--mantine-color-brand-filled)" />
        <path d="M16 10v12M10 16h12" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
      </svg>
      <span style={{ fontFamily: 'Literata, Georgia, serif', fontWeight: 600, fontSize: 20, letterSpacing: '-0.01em', lineHeight: 1 }}>
        Hamshira
        <span style={{ marginLeft: 1, color: inverted ? 'inherit' : 'var(--mantine-color-brand-text)' }}>+</span>
      </span>
    </Link>
  )
}
