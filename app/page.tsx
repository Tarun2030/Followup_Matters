'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ChapterDef = {
  id: string
  heading: string
  body: string
}

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------

function useCountUp(target: number, duration = 1500, start = false): number {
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

function useInView(threshold = 0.2, rootMargin = '0px') {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true) },
      { threshold, rootMargin }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold, rootMargin])
  return { ref, inView }
}

function useActiveChapter(count: number) {
  const [activeIndex, setActiveIndex] = useState(0)
  const chapterRefs = useRef<Array<HTMLDivElement | null>>(Array(count).fill(null))

  const setChapterRef = (i: number) => (el: HTMLDivElement | null) => {
    chapterRefs.current[i] = el
  }

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = chapterRefs.current.indexOf(entry.target as HTMLDivElement)
            if (idx !== -1) setActiveIndex(idx)
          }
        })
      },
      { rootMargin: '-40% 0px -40% 0px', threshold: 0 }
    )
    chapterRefs.current.forEach((el) => { if (el) observer.observe(el) })
    return () => observer.disconnect()
  }, [count])

  return { setChapterRef, activeIndex }
}

// ---------------------------------------------------------------------------
// Nav
// ---------------------------------------------------------------------------

function Nav() {
  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
      backdropFilter: 'blur(12px)',
      background: 'rgba(13,15,20,0.8)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
    }}>
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-5 flex items-center justify-between">
        <span className="font-serif" style={{ fontSize: 22, color: 'var(--text-on-dark)' }}>FollowUp</span>
        <div className="flex items-center gap-4 md:gap-8">
          <a href="#problem" className="hidden md:block" style={{ color: 'var(--text-grey)', fontSize: 14, textDecoration: 'none' }}>How it works</a>
          <a href="#pricing" className="hidden md:block" style={{ color: 'var(--text-grey)', fontSize: 14, textDecoration: 'none' }}>Pricing</a>
          <Link href="/login" className="cta-primary" style={{ padding: '8px 20px', fontSize: 14 }}>Get Started</Link>
        </div>
      </div>
    </nav>
  )
}

// ---------------------------------------------------------------------------
// PhoneMockup
// ---------------------------------------------------------------------------

function PhoneMockup() {
  const [showMissed, setShowMissed] = useState(false)
  const fired = useRef(false)

  useEffect(() => {
    if (fired.current) return
    fired.current = true
    const t = setTimeout(() => setShowMissed(true), 2800)
    return () => clearTimeout(t)
  }, [])

  return (
    <div style={{ animation: 'phone-float 4s ease-in-out infinite' }}>
      <div style={{
        width: '100%',
        maxWidth: 300,
        background: '#1A1F2A',
        borderRadius: 36,
        padding: 14,
        boxShadow: '0 40px 100px rgba(0,0,0,0.6), 0 0 80px rgba(42,157,143,0.12)',
      }}>
        {/* Screen */}
        <div style={{ background: '#0B141A', borderRadius: 26, overflow: 'hidden', minHeight: 440 }}>
          {/* Chat header */}
          <div style={{ background: '#1F2C34', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 14, fontWeight: 600 }}>P</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#E8EAF0' }}>Priya Sharma</div>
              <div style={{ fontSize: 11, color: '#8696A0' }}>online</div>
            </div>
          </div>
          {/* Chat body */}
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {/* Outgoing reminder bubble */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div style={{
                background: '#005C4B',
                borderRadius: '16px 4px 16px 16px',
                padding: '10px 12px',
                maxWidth: 240,
                fontSize: 13,
                lineHeight: 1.5,
                color: '#E8EAF0',
              }}>
                Hi Priya, your appointment at Sharma Clinic is confirmed for tomorrow at 11:00 AM. Reply YES to confirm or NO to reschedule.
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 4, marginTop: 4 }}>
                  <span style={{ fontSize: 11, color: '#8696A0' }}>9:41 AM</span>
                  <svg width="18" height="10" viewBox="0 0 18 10" fill="none">
                    <path d="M1 5l3 3 5-7" stroke="#53BDEB" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M6 5l3 3 5-7" stroke="#53BDEB" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
            </div>
            {/* Silence — no reply */}
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <span style={{ fontSize: 11, color: '#8696A0', background: 'rgba(0,0,0,0.3)', padding: '3px 10px', borderRadius: 8 }}>No reply</span>
            </div>
            {/* Missed appointment label — fades in after delay */}
            {showMissed && (
              <div className="animate-fade-rise" style={{ textAlign: 'center' }}>
                <span style={{ fontSize: 12, color: '#ff6b6b', background: 'rgba(224,82,82,0.15)', border: '1px solid rgba(224,82,82,0.3)', padding: '4px 12px', borderRadius: 8 }}>
                  Missed appointment — 11:00 AM
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// ScrollChevron
// ---------------------------------------------------------------------------

function ScrollChevron() {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    const onScroll = () => { if (window.scrollY > 80) setHidden(true) }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div style={{
      position: 'absolute', bottom: 36, left: '50%',
      opacity: hidden ? 0 : 1,
      transition: 'opacity 400ms ease',
      zIndex: 2,
      animation: 'chevron-bounce 1.8s ease-in-out infinite',
    }}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M6 9l6 6 6-6" stroke="var(--text-grey)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Hero (Act 1)
// ---------------------------------------------------------------------------

function Hero() {
  return (
    <section style={{ position: 'relative', minHeight: '100vh', background: 'var(--bg-dark)', overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
      {/* Orbs */}
      <div aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        <div className="orb orb-teal" />
        <div className="orb orb-indigo" />
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-24 md:pt-32 pb-12 md:pb-24 w-full" style={{ position: 'relative', zIndex: 1 }}>
        <div className="grid md:grid-cols-2 gap-16 items-center">
          {/* Left copy */}
          <div>
            <div className="animate-fade-rise" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(42,157,143,0.1)', border: '1px solid rgba(42,157,143,0.25)', borderRadius: 9999, padding: '5px 14px', marginBottom: 28 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--teal)', display: 'inline-block' }} />
              <span style={{ fontSize: 12, color: 'var(--teal)', letterSpacing: 0.5 }}>For clinics, salons & studios across India</span>
            </div>

            <h1 className="animate-fade-rise font-serif" style={{
              fontSize: 'clamp(2.8rem, 6vw, 5rem)',
              lineHeight: 1.05,
              color: 'var(--text-on-dark)',
              fontWeight: 400,
              marginBottom: 24,
            }}>
              Your clients forget their appointments.<br />Every single week.
            </h1>

            <p className="animate-fade-rise-delay-1" style={{
              fontSize: 18,
              lineHeight: 1.7,
              color: 'var(--text-muted)',
              maxWidth: 500,
              marginBottom: 40,
            }}>
              That&apos;s not their fault. It&apos;s just how people work. But every forgotten appointment is ₹1,500 you handed to nobody.
            </p>

            <div className="animate-fade-rise-delay-2" style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
              <Link href="/login" className="cta-primary">Stop losing appointments →</Link>
              <a href="#problem" style={{ fontSize: 14, color: 'var(--text-grey)', textDecoration: 'none' }}>See how it works ↓</a>
            </div>

            <p className="animate-fade-rise-delay-3" style={{ marginTop: 20, fontSize: 12, color: 'var(--text-grey)' }}>
              ₹1,500/month per location. No setup fee. Cancel anytime.
            </p>
          </div>

          {/* Right — phone mockup */}
          <div className="animate-fade-rise-delay-3" style={{ display: 'flex', justifyContent: 'center' }}>
            <PhoneMockup />
          </div>
        </div>
      </div>

      <ScrollChevron />
    </section>
  )
}

// ---------------------------------------------------------------------------
// Visuals — Problem section
// ---------------------------------------------------------------------------

function MissedCallsVisual({ visible }: { visible: boolean }) {
  const [calls, setCalls] = useState<string[]>([])
  useEffect(() => {
    if (!visible) { setCalls([]); return }
    const phones = ['+91 98456 12xxx', '+91 77012 34xxx', '+91 93456 78xxx', '+91 81234 56xxx', '+91 70123 45xxx', '+91 99001 23xxx', '+91 88456 78xxx', '+91 76543 21xxx']
    let i = 0
    const interval = setInterval(() => {
      if (i >= phones.length) { clearInterval(interval); return }
      setCalls(prev => [...prev, phones[i]])
      i++
    }, 900)
    return () => clearInterval(interval)
  }, [visible])

  return (
    <div className="glass-dark" style={{ width: '100%', maxWidth: 380, padding: 24, minHeight: 340 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-on-dark)' }}>Receptionist — Monday</span>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>8:30 AM</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {calls.map((phone, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', background: 'rgba(224,82,82,0.08)', borderRadius: 8, animation: 'slide-in-left 400ms ease forwards' }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2L2 12" stroke="var(--red)" strokeWidth="1.5" strokeLinecap="round"/></svg>
            <span style={{ fontSize: 12, color: 'var(--text-on-dark)', fontFamily: 'monospace' }}>{phone}</span>
            <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--red)' }}>Missed</span>
          </div>
        ))}
        {calls.length < 8 && (
          <div style={{ fontSize: 11, color: 'var(--text-muted)', padding: '4px 0' }}>Calling...</div>
        )}
      </div>
      {calls.length >= 8 && (
        <div className="animate-fade-rise" style={{ marginTop: 16, padding: '10px 14px', background: 'rgba(224,82,82,0.12)', border: '1px solid rgba(224,82,82,0.2)', borderRadius: 10 }}>
          <span style={{ fontSize: 13, color: 'var(--red)' }}>8 patients unreachable — 45 min lost</span>
        </div>
      )}
    </div>
  )
}

function CalendarLossVisual({ visible }: { visible: boolean }) {
  const noShowSlots = [1, 3, 7, 10, 13]
  const total = 15

  return (
    <div className="glass-dark" style={{ width: '100%', maxWidth: 380, padding: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(d => (
          <span key={d} style={{ fontSize: 11, color: 'var(--text-muted)', flex: 1, textAlign: 'center' }}>{d}</span>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
        {Array.from({ length: total }).map((_, i) => {
          const isNoShow = noShowSlots.includes(i)
          return (
            <div key={i} style={{
              height: 44,
              borderRadius: 8,
              background: isNoShow ? 'rgba(224,82,82,0.12)' : 'rgba(42,157,143,0.1)',
              border: isNoShow ? '1px solid rgba(224,82,82,0.25)' : '1px solid rgba(42,157,143,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: visible ? 1 : 0,
              animation: visible ? `fade-up-sm 400ms ease ${i * 80}ms forwards` : 'none',
            }}>
              {isNoShow && <span style={{ fontSize: 9, color: 'var(--red)', fontWeight: 600 }}>NO SHOW</span>}
            </div>
          )
        })}
      </div>
      <div className="animate-fade-rise" style={{ marginTop: 20, textAlign: 'center' }}>
        <div className="font-serif" style={{ fontSize: 32, color: 'var(--red)', fontWeight: 400 }}>₹18,000</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>lost this month to no-shows</div>
      </div>
    </div>
  )
}

function WhatsAppChaosVisual() {
  return (
    <div className="whatsapp-chaos-visual">
      {/* Left — manual chaos */}
      <div className="glass-dark" style={{ flex: 1, padding: 16 }}>
        <div style={{ fontSize: 10, color: 'var(--red)', marginBottom: 10, letterSpacing: 1, textTransform: 'uppercase' }}>Manual</div>
        {['Sent to wrong number', 'Forgot Tuesday batch', '"Remind Priya??" draft', 'Replied at 11pm', 'No record of reply'].map((t, i) => (
          <div key={i} style={{ fontSize: 11, color: 'var(--text-muted)', padding: '5px 8px', marginBottom: 4, background: 'rgba(255,255,255,0.03)', borderRadius: 6, borderLeft: '2px solid rgba(224,82,82,0.4)' }}>{t}</div>
        ))}
      </div>
      {/* Right — automated */}
      <div className="glass-dark" style={{ flex: 1, padding: 16 }}>
        <div style={{ fontSize: 10, color: 'var(--teal)', marginBottom: 10, letterSpacing: 1, textTransform: 'uppercase' }}>Automated</div>
        {['6PM: 12 reminders sent', 'All delivered ✓', 'Replies logged', 'Dashboard updated', 'Zero effort'].map((t, i) => (
          <div key={i} style={{ fontSize: 11, color: 'var(--text-on-dark)', padding: '5px 8px', marginBottom: 4, background: 'rgba(42,157,143,0.05)', borderRadius: 6, borderLeft: '2px solid rgba(42,157,143,0.4)' }}>{t}</div>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Visuals — Solution section
// ---------------------------------------------------------------------------

function SheetToMessageVisual() {
  return (
    <div className="sheet-to-msg-visual">
      {/* Sheet box */}
      <div className="glass-dark" style={{ padding: 20, textAlign: 'center', minWidth: 110 }}>
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" style={{ marginBottom: 8 }}>
          <rect x="4" y="6" width="32" height="28" rx="3" stroke="var(--teal)" strokeWidth="1.5"/>
          <path d="M4 14h32M14 14v20M24 14v20" stroke="var(--teal)" strokeWidth="1.5"/>
        </svg>
        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Your Google Sheet</div>
      </div>

      {/* Animated arrow */}
      <div className="sheet-to-msg-arrow">
        <svg style={{ width: '100%', height: 4 }} preserveAspectRatio="none" viewBox="0 0 100 4">
          <line x1="0" y1="2" x2="88" y2="2" stroke="var(--teal)" strokeWidth="1.5" strokeDasharray="4 4" style={{ animation: 'marching 1s linear infinite' }}/>
          <path d="M88 0l6 2-6 2" fill="none" stroke="var(--teal)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>

      {/* WhatsApp bubble */}
      <div className="glass-dark" style={{ padding: 14, maxWidth: 170 }}>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>WhatsApp — 6PM</div>
        <div style={{ background: '#005C4B', borderRadius: '12px 4px 12px 12px', padding: '8px 10px', fontSize: 11, color: '#E8EAF0', lineHeight: 1.5 }}>
          Hi Priya, reminder for tomorrow at 11 AM. Reply YES or NO.
        </div>
        <div style={{ marginTop: 6, fontSize: 10, color: 'var(--teal)' }}>Delivered ✓✓</div>
      </div>
    </div>
  )
}

function TypingMessageVisual({ visible }: { visible: boolean }) {
  const fullText = 'Hi Priya, your appointment at Sharma Clinic is confirmed for tomorrow at 11:00 AM. Reply YES to confirm or NO to reschedule.'
  const [phase, setPhase] = useState<'typing' | 'message' | 'reply'>('typing')
  const [typed, setTyped] = useState(0)

  useEffect(() => {
    if (!visible) { setPhase('typing'); setTyped(0); return }
    const t1 = setTimeout(() => setPhase('message'), 1000)
    return () => clearTimeout(t1)
  }, [visible])

  useEffect(() => {
    if (phase !== 'message') return
    if (typed >= fullText.length) {
      const t = setTimeout(() => setPhase('reply'), 600)
      return () => clearTimeout(t)
    }
    const interval = setInterval(() => setTyped(p => p + 1), 25)
    return () => clearInterval(interval)
  }, [phase, typed, fullText.length])

  useEffect(() => {
    if (phase !== 'reply') return
    const t = setTimeout(() => { setPhase('typing'); setTyped(0) }, 4000)
    return () => clearTimeout(t)
  }, [phase])

  return (
    <div className="glass-dark" style={{ width: '100%', maxWidth: 340, padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 11, fontWeight: 600 }}>P</div>
        <span style={{ fontSize: 13, color: 'var(--text-on-dark)' }}>Priya Sharma</span>
      </div>
      {phase === 'typing' && (
        <div style={{ display: 'flex', gap: 4, padding: '10px 14px', background: 'rgba(255,255,255,0.06)', borderRadius: 12, width: 'fit-content' }}>
          {[0, 1, 2].map(i => (
            <span key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--text-muted)', display: 'inline-block', animation: `typing-dot 1.2s ease-in-out ${i * 0.15}s infinite` }} />
          ))}
        </div>
      )}
      {(phase === 'message' || phase === 'reply') && (
        <div style={{ background: '#005C4B', borderRadius: '4px 16px 16px 16px', padding: '10px 14px', fontSize: 13, lineHeight: 1.55, color: '#E8EAF0' }}>
          {fullText.slice(0, typed)}
          {typed < fullText.length && <span style={{ opacity: 0.5 }}>|</span>}
        </div>
      )}
      {phase === 'reply' && (
        <div className="animate-fade-rise" style={{ marginTop: 8, display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ background: '#005C4B', borderRadius: '16px 4px 16px 16px', padding: '8px 14px', fontSize: 13, color: '#E8EAF0', fontWeight: 600 }}>
            YES ✓
          </div>
        </div>
      )}
    </div>
  )
}

function DashboardTableVisual({ visible }: { visible: boolean }) {
  const rows = [
    { name: 'Priya Sharma', time: '11:00 AM', status: 'confirmed' },
    { name: 'Rahul Gupta', time: '11:30 AM', status: 'confirmed' },
    { name: 'Anita Patel', time: '12:00 PM', status: 'reschedule' },
    { name: 'Suresh Kumar', time: '2:00 PM', status: 'pending' },
  ]
  const [shown, setShown] = useState(0)
  const [animated, setAnimated] = useState<Set<number>>(new Set())

  useEffect(() => {
    if (!visible) { setShown(0); setAnimated(new Set()); return }
    let i = 0
    const interval = setInterval(() => {
      if (i >= rows.length) { clearInterval(interval); return }
      setShown(prev => prev + 1)
      const capturedI = i
      setTimeout(() => {
        setAnimated(prev => new Set([...prev, capturedI]))
      }, 500)
      i++
    }, 600)
    return () => clearInterval(interval)
  }, [visible, rows.length])

  const statusStyle = (status: string, isAnimated: boolean): React.CSSProperties => {
    if (!isAnimated) return { background: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)' }
    if (status === 'confirmed') return { background: 'rgba(42,157,143,0.15)', color: 'var(--teal)' }
    if (status === 'reschedule') return { background: 'rgba(233,169,75,0.15)', color: 'var(--amber)' }
    return { background: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)' }
  }

  return (
    <div className="glass-dark" style={{ width: '100%', maxWidth: 400, overflow: 'hidden' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '8px 16px', padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Patient</span>
        <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Time</span>
        <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Reply</span>
      </div>
      {rows.slice(0, shown).map((row, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '8px 16px', padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)', animation: 'fade-up-sm 400ms ease forwards' }}>
          <span style={{ fontSize: 13, color: 'var(--text-on-dark)' }}>{row.name}</span>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{row.time}</span>
          <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 9999, transition: 'all 500ms ease', ...statusStyle(row.status, animated.has(i)) }}>
            {animated.has(i) ? (row.status === 'confirmed' ? 'YES' : row.status === 'reschedule' ? 'NO' : '...') : '...'}
          </span>
        </div>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------------------
// ProblemSection
// ---------------------------------------------------------------------------

function ProblemSection() {
  const { setChapterRef, activeIndex } = useActiveChapter(3)

  const chapters = [
    {
      id: 'p1',
      heading: 'Monday morning. Your staff calls 12 clients. Reaches 4.',
      body: 'Most clinics, salons, and studios in India still rely on phone calls to confirm appointments. Your staff spends 30–45 minutes every morning on hold, busy tones, and voicemails nobody listens to. The other 8 clients find out tomorrow when they forget to show up.',
    },
    {
      id: 'p2',
      heading: 'The average Indian clinic or salon loses ₹18,000 every month to no-shows.',
      body: 'Four to six missed appointments per week is normal. At ₹750 average per booking, that\'s ₹3,000–₹4,500 gone per week. Money that was already on your calendar. Already expected. Just never collected.',
    },
    {
      id: 'p3',
      heading: 'WhatsApp works. Doing it manually doesn\'t.',
      body: 'You\'ve probably already tried sending WhatsApp reminders yourself. It works when you remember. When you\'re not with a client. When your phone is charged. Manual means inconsistent. Inconsistent means still missing appointments.',
    },
  ]

  const renderVisual = (i: number) => {
    if (i === 0) return <MissedCallsVisual visible={activeIndex === 0} />
    if (i === 1) return <CalendarLossVisual visible={activeIndex === 1} />
    return <WhatsAppChaosVisual />
  }

  return (
    <section id="problem" style={{ background: 'var(--bg-navy)', position: 'relative' }}>
      <div className="chapter-grid max-w-7xl mx-auto px-4 md:px-8">
        {/* Text column */}
        <div>
          {chapters.map((chapter, i) => (
            <div key={chapter.id} ref={setChapterRef(i)} className="chapter-item">
              <div style={{ fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--teal)', marginBottom: 20 }}>
                {String(i + 1).padStart(2, '0')}
              </div>
              <h2 className="font-serif" style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)', lineHeight: 1.15, color: 'var(--text-on-dark)', fontWeight: 400, marginBottom: 24 }}>
                {chapter.heading}
              </h2>
              <p style={{ fontSize: 17, lineHeight: 1.7, color: 'var(--text-muted)', maxWidth: 460 }}>
                {chapter.body}
              </p>
              {/* Mobile visual — hidden on desktop via CSS */}
              <div className="chapter-mobile-visual">
                {renderVisual(i)}
              </div>
            </div>
          ))}
        </div>
        {/* Desktop sticky visual column */}
        <div className="chapter-sticky-col">
          <div style={{ position: 'sticky', top: 80, height: 'calc(100vh - 160px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {chapters.map((chapter, i) => (
                <div key={chapter.id} style={{
                  position: 'absolute',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: '100%',
                  opacity: activeIndex === i ? 1 : 0,
                  transform: activeIndex === i ? 'translateY(0)' : 'translateY(8px)',
                  transition: 'opacity 300ms ease, transform 300ms ease',
                  pointerEvents: activeIndex === i ? 'auto' : 'none',
                }}>
                  {renderVisual(i)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
// SolutionSection
// ---------------------------------------------------------------------------

function SolutionSection() {
  const { setChapterRef, activeIndex } = useActiveChapter(3)

  const chapters = [
    {
      id: 's1',
      heading: 'FollowUp reads your Google Sheet. Sends reminders. You do nothing.',
      body: 'You already have a spreadsheet with your appointments. Client name. Phone number. Date. Time. That\'s all we need. Every evening at 6PM, FollowUp reads tomorrow\'s appointments and sends each client a WhatsApp message. Automatically.',
    },
    {
      id: 's2',
      heading: 'A message that feels personal. Not like a robot sent it.',
      body: '94% of WhatsApp messages are read within 3 minutes of delivery. Your clients see their name, your business, their appointment time. It feels like you called.',
    },
    {
      id: 's3',
      heading: 'One dashboard. Every reply. No chasing.',
      body: 'When clients reply YES or NO, it shows up instantly in your dashboard. You walk in the next morning knowing exactly who\'s coming. Green, amber, grey.',
    },
  ]

  const renderVisual = (i: number) => {
    if (i === 0) return <SheetToMessageVisual />
    if (i === 1) return <TypingMessageVisual visible={activeIndex === 1} />
    return <DashboardTableVisual visible={activeIndex === 2} />
  }

  return (
    <section id="solution" style={{ background: 'var(--bg-deep)', position: 'relative' }}>
      <div className="chapter-grid max-w-7xl mx-auto px-4 md:px-8">
        {/* Text column */}
        <div>
          {chapters.map((chapter, i) => (
            <div key={chapter.id} ref={setChapterRef(i)} className="chapter-item">
              <div style={{ fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--teal)', marginBottom: 20 }}>
                {String(i + 1).padStart(2, '0')}
              </div>
              <h2 className="font-serif" style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)', lineHeight: 1.15, color: 'var(--text-on-dark)', fontWeight: 400, marginBottom: 24 }}>
                {chapter.heading}
              </h2>
              <p style={{ fontSize: 17, lineHeight: 1.7, color: 'var(--text-muted)', maxWidth: 460 }}>
                {chapter.body}
              </p>
              {/* Mobile visual — hidden on desktop via CSS */}
              <div className="chapter-mobile-visual">
                {renderVisual(i)}
              </div>
            </div>
          ))}
        </div>
        {/* Desktop sticky visual column */}
        <div className="chapter-sticky-col">
          <div style={{ position: 'sticky', top: 80, height: 'calc(100vh - 160px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {chapters.map((chapter, i) => (
                <div key={chapter.id} style={{
                  position: 'absolute',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: '100%',
                  opacity: activeIndex === i ? 1 : 0,
                  transform: activeIndex === i ? 'translateY(0)' : 'translateY(8px)',
                  transition: 'opacity 300ms ease, transform 300ms ease',
                  pointerEvents: activeIndex === i ? 'auto' : 'none',
                }}>
                  {renderVisual(i)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
// SetupSection
// ---------------------------------------------------------------------------

function SetupSection() {
  const { ref, inView } = useInView(0.2)
  const lineRef = useRef<SVGLineElement>(null)

  const steps = [
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <rect x="3" y="5" width="26" height="22" rx="3" stroke="var(--teal)" strokeWidth="1.5"/>
          <path d="M3 12h26M11 12v15M21 12v15" stroke="var(--teal)" strokeWidth="1.5"/>
        </svg>
      ),
      label: 'Paste your Google Sheet URL',
      body: 'The same spreadsheet you already use every day. We need 3 columns: name, phone number, appointment date.',
    },
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="12" stroke="var(--teal)" strokeWidth="1.5"/>
          <path d="M16 9v7l4 4" stroke="var(--teal)" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      ),
      label: 'Set your reminder time',
      body: 'We default to 6PM. Change it to whatever suits your clinic. Reminders go out the evening before each appointment.',
    },
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <path d="M6 17l4 4 10-10" stroke="var(--teal)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M16 4C9.4 4 4 9.4 4 16s5.4 12 12 12 12-5.4 12-12" stroke="var(--teal)" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      ),
      label: 'Go home. We handle tonight.',
      body: 'FollowUp runs every evening automatically. No logins, no manual sends. Check your dashboard tomorrow morning.',
    },
  ]

  const revealTransforms = [
    inView ? 'translate(0,0)' : 'translateX(-30px)',
    inView ? 'translate(0,0)' : 'translateY(30px)',
    inView ? 'translate(0,0)' : 'translateX(30px)',
  ]

  // lineRef is passed to SVGLineElement — the strokeDashoffset drives the animation via inline style
  void lineRef

  return (
    <section className="section-xl-vpad" style={{ background: 'var(--bg-navy)' }}>
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <h2 className="font-serif" style={{ fontSize: 'clamp(2.4rem, 5vw, 4rem)', color: 'var(--text-on-dark)', fontWeight: 400, lineHeight: 1.1, marginBottom: 16 }}>
            Setup takes 2 minutes. Not 2 days.
          </h2>
          <p style={{ fontSize: 17, color: 'var(--text-muted)', maxWidth: 480, margin: '0 auto' }}>
            No training. No migration. No new software to learn.
          </p>
        </div>

        <div ref={ref} style={{ position: 'relative' }}>
          {/* SVG dashed connector — desktop only */}
          <svg aria-hidden className="setup-connector" style={{ position: 'absolute', top: '35%', left: 0, width: '100%', height: 4, zIndex: 0, pointerEvents: 'none' }}
               preserveAspectRatio="none" viewBox="0 0 1000 4">
            <line
              ref={lineRef}
              x1="160" y1="2" x2="840" y2="2"
              stroke="var(--teal)"
              strokeWidth="1.5"
              strokeDasharray="6 6"
              strokeDashoffset={inView ? 0 : 800}
              style={{ transition: 'stroke-dashoffset 1.4s ease-out 0.4s' }}
            />
          </svg>

          <div className="setup-grid">
            {steps.map((step, i) => (
              <div key={i} className="glass-dark card-hover" style={{
                padding: '40px 32px',
                minHeight: 280,
                position: 'relative',
                overflow: 'hidden',
                opacity: inView ? 1 : 0,
                transform: revealTransforms[i],
                transition: `opacity 0.7s ease ${i * 0.15}s, transform 0.7s cubic-bezier(0.2,0.8,0.2,1) ${i * 0.15}s`,
              }}>
                <span style={{ position: 'absolute', top: 8, right: 16, fontFamily: 'var(--font-serif)', fontSize: 120, color: 'rgba(255,255,255,0.04)', lineHeight: 1 }}>
                  {i + 1}
                </span>
                <div style={{ marginBottom: 24 }}>{step.icon}</div>
                <h3 className="font-serif" style={{ fontSize: 22, color: 'var(--text-on-dark)', fontWeight: 400, lineHeight: 1.3, marginBottom: 12 }}>
                  {step.label}
                </h3>
                <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}>{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
// StakesSection
// ---------------------------------------------------------------------------

function StakesSection() {
  const { ref, inView } = useInView(0.2)
  return (
    <section className="section-xxl-vpad" style={{ background: 'var(--bg-dark)' }}>
      <div ref={ref} className="max-w-5xl mx-auto px-4 md:px-8" style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(30px)',
        transition: 'opacity 0.9s ease, transform 0.9s ease',
      }}>
        <h2 className="font-serif" style={{
          fontSize: 'clamp(2.6rem, 6vw, 5rem)',
          lineHeight: 1.1, fontWeight: 400,
          color: 'var(--text-on-dark)',
          letterSpacing: '-2px',
          marginBottom: 40,
        }}>
          Every day you wait is another Monday morning of missed calls.
        </h2>
        <p style={{ fontSize: 19, lineHeight: 1.7, color: 'var(--text-muted)', maxWidth: 600 }}>
          The clinics and salons signing up this month will have a 30% better no-show rate by next month. Their clients will feel more attended to. Their staff will stop dreading Monday mornings.
        </p>
        <p style={{ marginTop: 20, fontSize: 19, lineHeight: 1.7, color: 'var(--text-muted)', maxWidth: 600 }}>
          You already have the spreadsheet. You already have the clients. You&apos;re just missing the automation.
        </p>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
// StatsSection
// ---------------------------------------------------------------------------

function StatsSection() {
  const { ref, inView } = useInView(0.3)
  const clinics = useCountUp(124, 1200, inView)
  const reminders = useCountUp(12400, 1500, inView)
  const rate = useCountUp(87, 1000, inView)

  return (
    <section className="section-lg-vpad" style={{ background: 'var(--bg-stats)' }}>
      <div ref={ref} className="stats-grid max-w-6xl mx-auto px-4 md:px-8">
        {[
          { value: `${clinics}+`, label: 'Indian businesses using FollowUp' },
          { value: `${reminders.toLocaleString()}+`, label: 'Reminders sent this month' },
          { value: `${rate}%`, label: 'Average client reply rate' },
        ].map(s => (
          <div key={s.label}>
            <div className="font-serif" style={{ fontSize: '5rem', lineHeight: 1, color: 'var(--text-on-dark)', fontWeight: 400 }}>
              {s.value}
            </div>
            <div style={{ marginTop: 16, fontSize: 14, color: 'var(--text-muted)', letterSpacing: 0.5 }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
// PricingSection
// ---------------------------------------------------------------------------

function PricingSection() {
  return (
    <section id="pricing" className="section-xl-vpad" style={{ background: 'var(--bg-light)' }}>
      <div className="max-w-4xl mx-auto px-4 md:px-8" style={{ textAlign: 'center' }}>
        <h2 className="font-serif" style={{ fontSize: 'clamp(2.4rem, 5vw, 4rem)', color: 'var(--text-on-light)', fontWeight: 400, lineHeight: 1.15, marginBottom: 20 }}>
          ₹1,500 a month.<br />Less than one missed appointment.
        </h2>
        <p style={{ fontSize: 18, color: '#4B5563', lineHeight: 1.6, maxWidth: 520, margin: '0 auto 64px' }}>
          One missed appointment costs you more than a month of FollowUp. Do that math once and this becomes the easiest decision you make this week.
        </p>

        <div style={{
          maxWidth: 420, margin: '0 auto',
          background: '#fff',
          border: '1px solid rgba(42,157,143,0.3)',
          borderRadius: 24,
          boxShadow: '0 0 60px rgba(42,157,143,0.1), 0 30px 80px rgba(0,0,0,0.06)',
          padding: '48px 40px',
          textAlign: 'left',
        }}>
          <div className="font-serif" style={{ fontSize: '3.5rem', lineHeight: 1, color: 'var(--text-on-light)', fontWeight: 400 }}>₹1,500</div>
          <div style={{ fontSize: 15, color: '#6B7280', marginTop: 6, marginBottom: 32 }}>/ month per location</div>

          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 36px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              'Unlimited WhatsApp reminders',
              'Automated daily sends at 6PM',
              'Reply tracking dashboard',
              'Google Sheets sync',
              'Client reply history',
            ].map(f => (
              <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15, color: 'var(--text-on-light)' }}>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <circle cx="9" cy="9" r="9" fill="var(--teal)" fillOpacity="0.12"/>
                  <path d="M5 9l3 3 5-5" stroke="var(--teal)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {f}
              </li>
            ))}
          </ul>

          <Link
            href="/login"
            style={{
              display: 'block', background: 'var(--teal)', color: '#fff', borderRadius: 9999,
              padding: '14px', fontSize: 15, fontWeight: 600, textDecoration: 'none',
              textAlign: 'center', transition: 'transform 0.2s, box-shadow 0.2s',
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
            Start Free Trial →
          </Link>
        </div>

        {/* Testimonial */}
        <figure style={{ marginTop: 80, maxWidth: 600, margin: '80px auto 0' }}>
          <blockquote className="font-serif" style={{ fontSize: 24, lineHeight: 1.4, color: 'var(--text-on-light)', fontWeight: 400 }}>
            &ldquo;Our no-show rate dropped from 22% to 6% in the first month.&rdquo;
          </blockquote>
          <figcaption style={{ marginTop: 16, fontSize: 14, color: '#6B7280' }}>
            Dr. Anjali Mehta — Mehta Dental, Pune
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
// FAQSection
// ---------------------------------------------------------------------------

function FAQSection() {
  const [open, setOpen] = useState<number | null>(0)

  const faqs = [
    { q: "What if my clients don't use WhatsApp?", a: "97% of Indian smartphone users do. For the rare client who doesn't, your dashboard flags them so your staff can call." },
    { q: "Does my client data stay private?", a: "Data never leaves your Google Sheet. We only read appointment times and phone numbers — nothing is stored elsewhere." },
    { q: "What if my sheet format is different?", a: "We walk you through setup. Most sheets need 3 columns: name, phone number, date. We handle the rest." },
    { q: "Can I customise the message?", a: "Yes — message templates are fully editable in your dashboard. Add your business name, preferred tone, language." },
    { q: "What happens if a client replies NO?", a: "It shows in your dashboard immediately so you can offer a reschedule. No more silent cancellations." },
  ]

  return (
    <section className="section-lg-vpad" style={{ background: 'var(--bg-navy)' }}>
      <div className="max-w-3xl mx-auto px-4 md:px-8">
        <h2 className="font-serif" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', color: 'var(--text-on-dark)', fontWeight: 400, textAlign: 'center', marginBottom: 64 }}>
          Questions, answered.
        </h2>
        <div>
          {faqs.map((f, i) => {
            const isOpen = open === i
            return (
              <div key={i} style={{ borderTop: '1px solid rgba(255,255,255,0.08)', ...(i === faqs.length - 1 ? { borderBottom: '1px solid rgba(255,255,255,0.08)' } : {}) }}>
                <button onClick={() => setOpen(isOpen ? null : i)} style={{
                  width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '22px 0', background: 'transparent', border: 'none', cursor: 'pointer',
                  color: 'var(--text-on-dark)', fontSize: 16, fontFamily: 'inherit', textAlign: 'left',
                }}>
                  <span>{f.q}</span>
                  <span style={{ color: 'var(--teal)', fontSize: 22, transform: isOpen ? 'rotate(45deg)' : 'rotate(0)', transition: 'transform 200ms ease', flexShrink: 0, marginLeft: 16 }}>+</span>
                </button>
                <div style={{
                  overflow: 'hidden',
                  maxHeight: isOpen ? 160 : 0,
                  opacity: isOpen ? 1 : 0,
                  transition: 'max-height 300ms ease, opacity 200ms ease',
                }}>
                  <p style={{ paddingBottom: 24, color: 'var(--text-muted)', fontSize: 15, lineHeight: 1.7 }}>{f.a}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
// Footer
// ---------------------------------------------------------------------------

function Footer() {
  return (
    <footer style={{ background: 'var(--bg-dark)', padding: '48px 0', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="max-w-7xl mx-auto px-4 md:px-8" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <span className="font-serif" style={{ fontSize: 22, color: 'var(--text-on-dark)' }}>FollowUp</span>
        <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Built for clinics, salons, studios & every appointment business in India.</p>
        <div style={{ display: 'flex', gap: 24 }}>
          <a href="#" className="footer-link" style={{ fontSize: 13, color: 'var(--text-grey)', textDecoration: 'none' }}>Privacy Policy</a>
          <a href="#" className="footer-link" style={{ fontSize: 13, color: 'var(--text-grey)', textDecoration: 'none' }}>Terms</a>
        </div>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.2)', marginTop: 8 }}>© 2025 FollowUp</p>
      </div>
    </footer>
  )
}

// ---------------------------------------------------------------------------
// Default export
// ---------------------------------------------------------------------------

export default function LandingPage() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <ProblemSection />
        <SolutionSection />
        <SetupSection />
        <StakesSection />
        <StatsSection />
        <PricingSection />
        <FAQSection />
        <Footer />
      </main>
    </>
  )
}
