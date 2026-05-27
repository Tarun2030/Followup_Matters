import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  title: 'FollowUp — WhatsApp Appointment Reminders for Clinics',
  description:
    'Automated WhatsApp appointment reminders for Indian clinics, salons, and studios. Paste your Google Sheet, we handle the rest.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}
        className="min-h-full antialiased"
      >
        {children}
      </body>
    </html>
  )
}
