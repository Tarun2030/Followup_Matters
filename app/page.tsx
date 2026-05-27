'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

function useCountUp(target: number, duration = 1500, start = false) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!start) return
    let startTime: number | null = null
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      setCount(Math.floor(progress * target))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [start, target, duration])
  return count
}

function useInView(threshold = 0.2) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true) },
      { threshold }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])
  return { ref, inView }
}

function StatsBar() {
  const { ref, inView } = useInView(0.3)
  const clinics = useCountUp(124, 1200, inView)
  const reminders = useCountUp(12400, 1500, inView)
  const rate = useCountUp(87, 1000, inView)

  return (
    <div ref={ref} className="py-16 border-y" style={{ borderColor: 'rgba(26,31,54,0.08)' }}>
      <div className="max-w-7xl mx-auto px-8 grid grid-cols-3 gap-8 text-center">
        {[
          { value: `${clinics}+`, label: 'Clinics using FollowUp' },
          { value: `${reminders.toLocaleString()}+`, label: 'Reminders sent this month' },
          { value: `${rate}%`, label: 'Average reply rate' },
        ].map((stat) => (
          <div key={stat.label}>
            <div className="text-4xl font-bold" style={{ color: '#1A1F36' }}>{stat.value}</div>
            <div className="mt-1 text-sm" style={{ color: '#6F6F6F' }}>{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function HowItWorksStep({
  icon, label, delay, inView,
}: { icon: React.ReactNode; label: string; delay: number; inView: boolean }) {
  return (
    <div
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(20px)',
        transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
        background: '#fff',
        borderRadius: '16px',
        padding: '32px 24px',
        boxShadow: '0 1px 4px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)',
        textAlign: 'center',
        flex: 1,
      }}
    >
      <div className="flex justify-center mb-4">{icon}</div>
      <div style={{ fontWeight: 500, color: '#1A1F36', fontSize: '15px' }}>{label}</div>
    </div>
  )
}

function HowItWorks() {
  const { ref, inView } = useInView(0.2)
  return (
    <section id="how-it-works" className="py-24">
      <div className="max-w-7xl mx-auto px-8">
        <h2 className="text-center text-2xl font-semibold mb-12" style={{ color: '#1A1F36' }}>
          How it works
        </h2>
        <div ref={ref} className="flex flex-col md:flex-row items-stretch gap-0">
          <HowItWorksStep delay={0} inView={inView} label="Paste your sheet"
            icon={<svg width="36" height="36" viewBox="0 0 36 36" fill="none"><rect x="4" y="6" width="28" height="24" rx="3" stroke="#2A9D8F" strokeWidth="2"/><path d="M4 12h28M12 12v18M20 12v18" stroke="#2A9D8F" strokeWidth="2"/></svg>}
          />
          <div className="hidden md:flex items-center px-2">
            <div style={{ width: 32, height: 2, background: 'rgba(42,157,143,0.3)' }} />
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M0 6h10M7 3l3 3-3 3" stroke="#2A9D8F" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </div>
          <HowItWorksStep delay={120} inView={inView} label="We send reminders"
            icon={<svg width="36" height="36" viewBox="0 0 36 36" fill="none"><path d="M18 6a10 10 0 0 1 10 10c0 4-1.5 6-3 8l1 4-4-2c-1.2.6-2.6 1-4 1A10 10 0 0 1 8 16a10 10 0 0 1 10-10Z" stroke="#2A9D8F" strokeWidth="2"/><path d="M13 16h10M13 20h6" stroke="#2A9D8F" strokeWidth="2" strokeLinecap="round"/></svg>}
          />
          <div className="hidden md:flex items-center px-2">
            <div style={{ width: 32, height: 2, background: 'rgba(42,157,143,0.3)' }} />
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M0 6h10M7 3l3 3-3 3" stroke="#2A9D8F" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </div>
          <HowItWorksStep delay={240} inView={inView} label="Patients reply"
            icon={<svg width="36" height="36" viewBox="0 0 36 36" fill="none"><path d="M6 10l12 9 12-9" stroke="#2A9D8F" strokeWidth="2" strokeLinecap="round"/><rect x="6" y="8" width="24" height="20" rx="3" stroke="#2A9D8F" strokeWidth="2"/></svg>}
          />
        </div>
      </div>
    </section>
  )
}

export default function LandingPage() {
  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
      {/* Background gradient mesh */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{
          position: 'absolute', top: 0, right: 0, width: '60vw', height: '60vh',
          background: 'radial-gradient(ellipse at 80% 10%, rgba(42,157,143,0.10) 0%, transparent 70%)',
        }} />
        <div style={{
          position: 'absolute', bottom: 0, left: 0, width: '50vw', height: '50vh',
          background: 'radial-gradient(ellipse at 10% 90%, rgba(180,175,170,0.12) 0%, transparent 70%)',
        }} />
        {/* Noise grain */}
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.04 }}>
          <filter id="noise"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
          <rect width="100%" height="100%" filter="url(#noise)" />
        </svg>
      </div>

      {/* Sticky Nav */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 50,
        backdropFilter: 'blur(12px)',
        background: 'rgba(255,255,255,0.7)',
        borderBottom: '1px solid rgba(255,255,255,0.3)',
      }}>
        <div className="max-w-7xl mx-auto px-8 py-5 flex items-center justify-between">
          <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: '22px', color: '#1A1F36', fontWeight: 400 }}>
            FollowUp
          </span>
          <div className="flex items-center gap-8">
            <a href="#how-it-works" style={{ color: '#6F6F6F', fontSize: '14px', textDecoration: 'none', position: 'relative' }}
              className="nav-link">How it works</a>
            <a href="#pricing" style={{ color: '#6F6F6F', fontSize: '14px', textDecoration: 'none' }}>Pricing</a>
            <Link href="/login" style={{
              background: '#2A9D8F', color: '#fff', borderRadius: '9999px',
              padding: '8px 20px', fontSize: '14px', fontWeight: 500, textDecoration: 'none',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.transform = 'scale(1.03)'
                ;(e.currentTarget as HTMLElement).style.boxShadow = '0 0 20px rgba(42,157,143,0.3)'
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.transform = 'scale(1)'
                ;(e.currentTarget as HTMLElement).style.boxShadow = 'none'
              }}
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Hero */}
        <section className="max-w-7xl mx-auto px-8 pt-24 pb-20">
          <div className="flex flex-col md:flex-row items-center gap-16">
            {/* Left */}
            <div className="flex-1 max-w-xl">
              <h1 className="animate-fade-rise" style={{
                fontFamily: "'Instrument Serif', serif",
                fontSize: 'clamp(2.4rem, 5vw, 3.6rem)',
                lineHeight: 1.15, color: '#1A1F36', fontWeight: 400, marginBottom: '24px',
              }}>
                Never miss a patient reminder again.
              </h1>
              <p className="animate-fade-rise-delay-1" style={{
                fontSize: '18px', lineHeight: 1.7, color: '#6F6F6F', marginBottom: '36px', maxWidth: '460px',
              }}>
                Paste your Google Sheet. We send WhatsApp reminders to your patients the day before their appointment. They reply YES or NO. You see it all in one place.
              </p>
              <div className="animate-fade-rise-delay-2 flex items-center gap-4 flex-wrap">
                <Link href="/login" style={{
                  background: '#2A9D8F', color: '#fff', borderRadius: '9999px',
                  padding: '14px 32px', fontSize: '15px', fontWeight: 600, textDecoration: 'none',
                  display: 'inline-block', transition: 'transform 0.2s, box-shadow 0.2s',
                }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.transform = 'scale(1.03)'
                    ;(e.currentTarget as HTMLElement).style.boxShadow = '0 0 20px rgba(42,157,143,0.3)'
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.transform = 'scale(1)'
                    ;(e.currentTarget as HTMLElement).style.boxShadow = 'none'
                  }}
                >
                  Start Free Trial
                </Link>
                <span style={{ fontSize: '13px', color: '#9CA3AF' }}>
                  ₹1,500/month per clinic. No setup fee.
                </span>
              </div>
            </div>

            {/* Right — WhatsApp mockup */}
            <div className="animate-fade-rise-delay-3 flex-shrink-0">
              <div style={{
                backdropFilter: 'blur(20px)',
                background: 'rgba(255,255,255,0.6)',
                border: '1px solid rgba(255,255,255,0.5)',
                borderRadius: '24px',
                boxShadow: '0 8px 40px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)',
                padding: '24px',
                width: '320px',
              }}>
                {/* Phone chrome top */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#2A9D8F', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '14px', fontWeight: 600 }}>P</div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#1A1F36' }}>Priya</div>
                    <div style={{ fontSize: '11px', color: '#9CA3AF' }}>online</div>
                  </div>
                </div>
                {/* Message bubble */}
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <div style={{
                    background: '#DCF8C6',
                    borderRadius: '16px 4px 16px 16px',
                    padding: '12px 14px',
                    maxWidth: '260px',
                    fontSize: '13.5px',
                    lineHeight: 1.55,
                    color: '#1A1F36',
                  }}>
                    Hi Priya, your appointment at Sharma Clinic is confirmed for tomorrow at 11:00 AM. Reply YES to confirm or NO to reschedule.
                    <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '4px', marginTop: '6px' }}>
                      <span style={{ fontSize: '11px', color: '#9CA3AF' }}>9:41 AM</span>
                      <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
                        <path d="M1 5l3 3 5-7M6 5l3 3 5-7" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  </div>
                </div>
                {/* Reply hint */}
                <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                  <div style={{ background: '#2A9D8F', borderRadius: '9999px', padding: '6px 16px', fontSize: '13px', color: '#fff', fontWeight: 500 }}>YES ✓</div>
                  <div style={{ background: '#f5f5f5', borderRadius: '9999px', padding: '6px 16px', fontSize: '13px', color: '#6F6F6F', fontWeight: 500 }}>NO</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Bar */}
        <StatsBar />

        {/* How It Works */}
        <HowItWorks />

        {/* Pricing */}
        <section id="pricing" className="py-24">
          <div className="max-w-7xl mx-auto px-8 flex justify-center">
            <div style={{
              backdropFilter: 'blur(20px)',
              background: 'rgba(255,255,255,0.6)',
              border: '1px solid rgba(255,255,255,0.5)',
              borderRadius: '24px',
              boxShadow: '0 8px 40px rgba(0,0,0,0.08)',
              padding: '48px 56px',
              maxWidth: '420px',
              width: '100%',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '48px', fontWeight: 700, color: '#1A1F36', lineHeight: 1 }}>₹1,500</div>
              <div style={{ fontSize: '16px', color: '#6F6F6F', marginTop: '4px' }}>/ month</div>
              <div style={{ fontSize: '13px', color: '#9CA3AF', marginTop: '2px' }}>per clinic</div>
              <ul style={{ listStyle: 'none', padding: 0, margin: '32px 0', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  'Unlimited reminders',
                  'WhatsApp delivery',
                  'Reply tracking dashboard',
                  'Google Sheets sync',
                ].map((f) => (
                  <li key={f} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '15px', color: '#1A1F36' }}>
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="9" fill="#2A9D8F" fillOpacity="0.12"/><path d="M5 9l3 3 5-5" stroke="#2A9D8F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/login" style={{
                display: 'block', background: '#2A9D8F', color: '#fff', borderRadius: '9999px',
                padding: '14px', fontSize: '15px', fontWeight: 600, textDecoration: 'none',
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.transform = 'scale(1.03)'
                  ;(e.currentTarget as HTMLElement).style.boxShadow = '0 0 20px rgba(42,157,143,0.3)'
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.transform = 'scale(1)'
                  ;(e.currentTarget as HTMLElement).style.boxShadow = 'none'
                }}
              >
                Get Started
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 text-center" style={{ borderTop: '1px solid rgba(26,31,54,0.08)' }}>
          <p style={{ fontSize: '13px', color: '#9CA3AF', marginBottom: '12px' }}>
            © 2024 FollowUp. Built for Indian clinics and salons.
          </p>
          <div style={{ display: 'flex', gap: '24px', justifyContent: 'center' }}>
            <a href="#" style={{ fontSize: '13px', color: '#9CA3AF', textDecoration: 'none' }}>Privacy Policy</a>
            <a href="#" style={{ fontSize: '13px', color: '#9CA3AF', textDecoration: 'none' }}>Terms</a>
          </div>
        </footer>
      </div>
    </div>
  )
}
