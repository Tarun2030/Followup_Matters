import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { tomorrowISTRange } from '@/lib/time'
import { format, addDays } from 'date-fns'
import AppointmentsClient from './AppointmentsClient'

export default async function AppointmentsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: clinic } = await supabase
    .from('clinics')
    .select('id, name')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!clinic) {
    return (
      <div>
        <div style={{ marginBottom: '28px' }}>
          <h1 style={{ fontSize: '22px', fontWeight: 600, color: '#1A1F36', marginBottom: '4px' }}>
            Tomorrow's Appointments
          </h1>
        </div>
        <div style={{
          background: '#fff', borderRadius: '16px',
          border: '1px solid rgba(26,31,54,0.08)', padding: '32px',
          textAlign: 'center', maxWidth: '480px',
        }}>
          <p style={{ fontSize: '15px', color: '#1A1F36', fontWeight: 500, marginBottom: '8px' }}>
            No clinic set up yet
          </p>
          <p style={{ fontSize: '14px', color: '#9CA3AF', marginBottom: '24px' }}>
            You need to configure your clinic before adding appointments.
          </p>
          <Link
            href="/dashboard/settings"
            style={{
              display: 'inline-block',
              background: '#2A9D8F', color: '#fff',
              borderRadius: '9999px', padding: '10px 24px',
              fontSize: '14px', fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Set up your clinic
          </Link>
        </div>
      </div>
    )
  }

  const { start, end } = tomorrowISTRange()

  const { data: reminders } = await supabase
    .from('reminders')
    .select('id, patient_name, patient_phone, appointment_at')
    .eq('clinic_id', clinic.id)
    .eq('status', 'pending')
    .gte('appointment_at', start)
    .lt('appointment_at', end)
    .order('appointment_at', { ascending: true })

  const tomorrowLabel = format(addDays(new Date(), 1), 'EEEE, d MMMM yyyy')

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 600, color: '#1A1F36', marginBottom: '4px' }}>
          Tomorrow's Appointments
        </h1>
        <p style={{ fontSize: '14px', color: '#6F6F6F' }}>{tomorrowLabel}</p>
      </div>

      <AppointmentsClient clinicId={clinic.id} initialReminders={reminders ?? []} />
    </div>
  )
}
