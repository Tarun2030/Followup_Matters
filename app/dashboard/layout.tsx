import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

async function signOut() {
  'use server'
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: clinic } = await supabase
    .from('clinics')
    .select('name')
    .eq('user_id', user.id)
    .maybeSingle()

  return (
    <div style={{ minHeight: '100vh', background: '#FAFAF8' }}>
      <nav style={{ background: '#fff', borderBottom: '1px solid rgba(26,31,54,0.08)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 32px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '24px' }}>
          <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: '20px', color: '#1A1F36', fontWeight: 400 }}>
            FollowUp
          </span>
          <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
            <Link href="/dashboard" style={{ fontSize: '14px', color: '#6F6F6F', textDecoration: 'none' }}>Today</Link>
            <Link href="/dashboard/appointments" style={{ fontSize: '14px', color: '#6F6F6F', textDecoration: 'none' }}>Appointments</Link>
            <Link href="/dashboard/settings" style={{ fontSize: '14px', color: '#6F6F6F', textDecoration: 'none' }}>Settings</Link>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {clinic?.name && (
              <span style={{ fontSize: '14px', color: '#6F6F6F' }}>{clinic.name}</span>
            )}
            <form action={signOut}>
              <button type="submit" style={{
                background: 'transparent', border: '1px solid rgba(26,31,54,0.12)',
                borderRadius: '8px', padding: '6px 14px', fontSize: '13px',
                color: '#1A1F36', cursor: 'pointer',
              }}>
                Sign out
              </button>
            </form>
          </div>
        </div>
      </nav>
      <main style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px' }}>
        {children}
      </main>
    </div>
  )
}
