import Link from 'next/link'

const s = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  },
  card: {
    maxWidth: 420,
    width: '100%',
    background: '#fff',
    borderRadius: 12,
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    padding: '3rem 2rem',
    textAlign: 'center' as const,
  },
  logo: {
    fontSize: '1.5rem',
    fontWeight: 700,
    marginBottom: '0.5rem',
  },
  subtitle: {
    color: '#64748b',
    fontSize: '0.875rem',
    marginBottom: '2rem',
  },
  button: {
    display: 'block',
    width: '100%',
    padding: '0.75rem 1rem',
    borderRadius: 8,
    border: 'none',
    fontSize: '0.875rem',
    fontWeight: 600,
    cursor: 'pointer',
    textDecoration: 'none',
    textAlign: 'center' as const,
    marginBottom: '0.75rem',
  },
  primary: {
    background: '#2563eb',
    color: '#fff',
  },
  outline: {
    background: 'transparent',
    color: '#2563eb',
    border: '1px solid #e2e8f0',
  },
  footer: {
    marginTop: '2rem',
    fontSize: '0.75rem',
    color: '#94a3b8',
  },
}

export default function HomePage() {
  return (
    <div style={s.container}>
      <div style={s.card}>
        <div style={s.logo}>IntegrateWise</div>
        <p style={s.subtitle}>Sign in to your workspace</p>

        <Link href="/sign-in" style={{ ...s.button, ...s.primary }}>
          Sign In
        </Link>
        <Link href="/sign-up" style={{ ...s.button, ...s.outline }}>
          Create Account
        </Link>

        <p style={s.footer}>
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  )
}
