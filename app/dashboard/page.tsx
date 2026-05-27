import { createClient } from '@/lib/supabase/server'
import { format } from 'date-fns'

const STATUS_STYLE: Record<string, { label: string; color: string; bg: string; pulse?: boolean }> = {
  confirmed:  { label: 'Confirmed',   color: '#2A9D8F', bg: 'rgba(42,157,143,0.1)' },
  reschedule: { label: 'Reschedule',  color: '#E9A94B', bg: 'rgba(233,169,75,0.1)' },
  unknown:    { label: 'Unknown',     color: '#9CA3AF', bg: 'rgba(156,163,175,0.1)' },
  no_reply:   { label: 'No reply',    color: '#9CA3AF', bg: 'rgba(156,163,175,0.1)' },
  pending:    { label: 'Pending',     color: '#9CA3AF', bg: 'rgba(156,163,175,0.1)', pulse: true },
  sent:       { label: 'Sent',        color: '#6F6F6F', bg: 'rgba(111,111,111,0.08)' },
  failed:     { label: 'Failed',      color: '#E05252', bg: 'rgba(224,82,82,0.1)' },
}

function StatusPill({ status, pulse }: { status: string; pulse?: boolean }) {
  const s = STATUS_STYLE[status] ?? STATUS_STYLE['pending']
  return (
    <span className={pulse ? 'animate-pulse-pending' : ''} style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '3px 10px', borderRadius: '9999px',
      fontSize: '12px', fontWeight: 500,
      color: s.color, background: s.bg,
    }}>
      {s.label}
    </span>
  )
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const today = new Date()
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString()
  const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).toISOString()

  const { data: clinics } = await supabase
    .from('clinics')
    .select('id')
    .eq('user_id', user.id)

  const clinicIds = clinics?.map((c) => c.id) ?? []

  const { data: reminders } = clinicIds.length
    ? await supabase
        .from('reminders')
        .select('id, patient_name, patient_phone, appointment_at, message_sent_at, status, replies(reply_type, received_at)')
        .in('clinic_id', clinicIds)
        .gte('appointment_at', todayStart)
        .lt('appointment_at', todayEnd)
        .order('appointment_at', { ascending: true })
    : { data: [] }

  const rows = reminders ?? []

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 600, color: '#1A1F36', marginBottom: '4px' }}>
          Today's Reminders
        </h1>
        <p style={{ fontSize: '14px', color: '#6F6F6F' }}>
          {format(today, 'EEEE, d MMMM yyyy')}
        </p>
      </div>

      {rows.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 24px' }}>
          <div style={{ fontSize: '32px', marginBottom: '12px' }}>📋</div>
          <p style={{ fontSize: '16px', color: '#1A1F36', fontWeight: 500 }}>No reminders for today</p>
          <p style={{ fontSize: '14px', color: '#9CA3AF', marginTop: '6px' }}>
            Reminders for today's appointments will appear here once sent.
          </p>
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid rgba(26,31,54,0.08)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(26,31,54,0.08)' }}>
                  {['Patient', 'Phone', 'Appointment', 'Sent At', 'Reply'].map((h) => (
                    <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const reply = (r.replies as Array<{ reply_type: string; received_at: string }>)
                    ?.sort((a, b) => new Date(b.received_at).getTime() - new Date(a.received_at).getTime())[0]
                  const replyStatus = reply?.reply_type ?? (r.status === 'sent' ? 'no_reply' : r.status)
                  return (
                    <tr key={r.id} style={{ borderBottom: '1px solid rgba(26,31,54,0.05)' }}>
                      <td style={{ padding: '14px 20px', color: '#1A1F36', fontWeight: 500 }}>{r.patient_name}</td>
                      <td style={{ padding: '14px 20px', color: '#6F6F6F', fontFamily: 'monospace' }}>{r.patient_phone}</td>
                      <td style={{ padding: '14px 20px', color: '#1A1F36', whiteSpace: 'nowrap' }}>
                        {format(new Date(r.appointment_at), 'h:mm a')}
                      </td>
                      <td style={{ padding: '14px 20px', color: '#6F6F6F', whiteSpace: 'nowrap' }}>
                        {r.message_sent_at ? format(new Date(r.message_sent_at), 'h:mm a') : '—'}
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <StatusPill
                          status={replyStatus}
                          pulse={replyStatus === 'pending'}
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
