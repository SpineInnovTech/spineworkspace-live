import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const geistSans = Geist({ subsets: ['latin'], variable: '--font-geist-sans' })
const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
})

export const metadata: Metadata = {
  title: 'One Access — Connector Workspace',
  description:
    'Universal marketplace, connections, discovery, capabilities, hosts, grants, publications, and activity for the IntegrateWise One Access Network.',
}

export const viewport: Viewport = {
  themeColor: '#101311',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`dark bg-background ${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="font-sans">{children}</body>
    </html>
  )
}
