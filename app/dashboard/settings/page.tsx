'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function SettingsPage() {
  const [clinicName, setClinicName] = useState('')
  const [reminderTime, setReminderTime] = useState('18:00')
  const [phoneNumberId, setPhoneNumberId] = useState('')
  const [accessToken, setAccessToken] = useState('')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<'idle' | 'saved' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [clinicId, setClinicId] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('clinics')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()

      if (data) {
        setClinicId(data.id)
        setClinicName(data.name)
        setReminderTime(data.reminder_time ?? '18:00')
        setPhoneNumberId(data.phone_number_id ?? '')
        setAccessToken(data.whatsapp_access_token ?? '')
      }
    }
    load()
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setStatus('idle')

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const payload = {
      user_id: user.id,
      name: clinicName.trim(),
      reminder_time: reminderTime,
      phone_number_id: phoneNumberId.trim() || null,
      whatsapp_access_token: accessToken.trim() || null,
    }

    let error
    if (clinicId) {
      const result = await supabase.from('clinics').update(payload).eq('id', clinicId)
      error = result.error
    } else {
      const result = await supabase.from('clinics').insert(payload).select('id').single()
      error = result.error
      if (!error && result.data) setClinicId(result.data.id)
    }

    if (error) {
      setStatus('error')
      setErrorMsg(error.message)
    } else {
      setStatus('saved')
    }
    setSaving(false)
  }

  const inputStyle = {
    width: '100%', padding: '10px 14px', borderRadius: '8px',
    border: '1px solid rgba(26,31,54,0.15)', fontSize: '14px',
    color: '#1A1F36', outline: 'none', background: '#FAFAF8', boxSizing: 'border-box' as const,
  }

  return (
    <div style={{ maxWidth: '540px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 600, color: '#1A1F36', marginBottom: '4px' }}>Settings</h1>
        <p style={{ fontSize: '14px', color: '#6F6F6F' }}>Configure your clinic.</p>
      </div>

      <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid rgba(26,31,54,0.08)', padding: '32px' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#1A1F36', marginBottom: '6px' }}>
              Clinic Name
            </label>
            <input type="text" required value={clinicName} onChange={(e) => setClinicName(e.target.value)}
              placeholder="Sharma Dental Clinic" style={inputStyle} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#1A1F36', marginBottom: '6px' }}>
              Reminder Time (daily)
            </label>
            <input type="time" value={reminderTime} onChange={(e) => setReminderTime(e.target.value)}
              style={{ ...inputStyle, width: 'auto' }} />
            <p style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '6px' }}>
              IST. Cron fires once daily at this time.
            </p>
          </div>

          <div style={{ borderTop: '1px solid rgba(26,31,54,0.06)', paddingTop: '20px' }}>
            <p style={{ fontSize: '13px', fontWeight: 600, color: '#1A1F36', marginBottom: '4px' }}>WhatsApp Setup</p>
            <p style={{ fontSize: '12px', color: '#9CA3AF', marginBottom: '16px' }}>
              Your clinic's WhatsApp Business API credentials. Patients will receive reminders from your own number.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#1A1F36', marginBottom: '6px' }}>
                  Phone Number ID
                </label>
                <input type="text" value={phoneNumberId} onChange={(e) => setPhoneNumberId(e.target.value)}
                  placeholder="From Meta Developer Console" style={inputStyle} />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#1A1F36', marginBottom: '6px' }}>
                  Access Token
                </label>
                <input type="password" value={accessToken} onChange={(e) => setAccessToken(e.target.value)}
                  placeholder="Permanent access token from Meta" style={inputStyle} />
              </div>
            </div>
          </div>

          {status === 'error' && (
            <div style={{ fontSize: '13px', color: '#E05252', background: '#fef2f2', borderRadius: '8px', padding: '10px 14px' }}>
              {errorMsg}
            </div>
          )}

          {status === 'saved' && (
            <div style={{ fontSize: '13px', color: '#2A9D8F', background: 'rgba(42,157,143,0.08)', borderRadius: '8px', padding: '10px 14px' }}>
              Settings saved.
            </div>
          )}

          <button type="submit" disabled={saving} style={{
            background: saving ? '#9CA3AF' : '#2A9D8F', color: '#fff',
            borderRadius: '9999px', padding: '12px', fontSize: '14px',
            fontWeight: 600, border: 'none', cursor: saving ? 'not-allowed' : 'pointer',
            alignSelf: 'flex-start', minWidth: '120px',
          }}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </form>
      </div>
    </div>
  )
}
