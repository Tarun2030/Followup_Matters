'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div style={{ minHeight: '100vh', background: '#FAFAF8', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: '380px' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: '26px', color: '#1A1F36' }}>
            FollowUp
          </span>
          <p style={{ marginTop: '8px', fontSize: '14px', color: '#6F6F6F' }}>Sign in to your clinic dashboard</p>
        </div>

        <div style={{ background: '#fff', borderRadius: '16px', padding: '36px', boxShadow: '0 1px 4px rgba(0,0,0,0.06), 0 4px 24px rgba(0,0,0,0.04)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#1A1F36', marginBottom: '6px' }}>
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: '8px',
                  border: '1px solid rgba(26,31,54,0.15)', fontSize: '14px',
                  color: '#1A1F36', outline: 'none', background: '#FAFAF8',
                  boxSizing: 'border-box',
                }}
                placeholder="you@clinic.com"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#1A1F36', marginBottom: '6px' }}>
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: '8px',
                  border: '1px solid rgba(26,31,54,0.15)', fontSize: '14px',
                  color: '#1A1F36', outline: 'none', background: '#FAFAF8',
                  boxSizing: 'border-box',
                }}
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div style={{ fontSize: '13px', color: '#E05252', background: '#fef2f2', borderRadius: '8px', padding: '10px 14px' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                background: loading ? '#9CA3AF' : '#2A9D8F', color: '#fff',
                borderRadius: '9999px', padding: '12px', fontSize: '14px',
                fontWeight: 600, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s',
                marginTop: '4px',
              }}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
