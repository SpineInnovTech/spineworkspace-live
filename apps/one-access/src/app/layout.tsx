import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'IntegrateWise — Sign In',
  description: 'Access your IntegrateWise workspace',
}

const styles = {
  body: {
    margin: 0,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    background: '#f8fafc',
    color: '#1e293b',
    minHeight: '100vh',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body style={styles.body}>{children}</body>
    </html>
  )
}
