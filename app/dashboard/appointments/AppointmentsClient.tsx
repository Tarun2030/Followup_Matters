'use client'

import { useState, useRef } from 'react'
import { format, addDays } from 'date-fns'
import Papa from 'papaparse'
import { normalizePhone } from '@/lib/phone'

interface Reminder {
  id: string
  patient_name: string
  patient_phone: string
  appointment_at: string
}

interface CsvRow {
  name: string
  phone: string
  time: string
  date?: string
  valid: boolean
  error?: string
}

interface Props {
  clinicId: string
  initialReminders: Reminder[]
}

export default function AppointmentsClient({ clinicId, initialReminders }: Props) {
  const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd')

  const [rows, setRows] = useState<Reminder[]>(initialReminders)
  const [tab, setTab] = useState<'manual' | 'csv'>('manual')
  const [form, setForm] = useState({ name: '', phone: '', time: '' })
  const [csvFile, setCsvFile] = useState<File | null>(null)
  const [csvPreview, setCsvPreview] = useState<CsvRow[]>([])
  const [sending, setSending] = useState(false)
  const [addingLoading, setAddingLoading] = useState(false)
  const [importLoading, setImportLoading] = useState(false)
  const [sendResult, setSendResult] = useState<{ sent: number; failed: number } | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const dropZoneRef = useRef<HTMLDivElement>(null)

  async function handleManualAdd(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)

    if (!form.name.trim()) {
      setFormError('Patient name is required.')
      return
    }
    if (!form.time) {
      setFormError('Appointment time is required.')
      return
    }

    let normalizedPhone: string
    try {
      normalizedPhone = normalizePhone(form.phone)
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Invalid phone number.')
      return
    }

    setAddingLoading(true)
    const { createClient } = await import('@/lib/supabase/client')
    const supabase = createClient()

    const appointment_at = new Date(`${tomorrow}T${form.time}:00+05:30`).toISOString()

    const { data, error } = await supabase
      .from('reminders')
      .insert({
        clinic_id: clinicId,
        patient_name: form.name.trim(),
        patient_phone: normalizedPhone,
        appointment_at,
        status: 'pending',
      })
      .select('id, patient_name, patient_phone, appointment_at')
      .single()

    if (error) {
      setFormError(error.message)
    } else if (data) {
      setRows((prev) => [data as Reminder, ...prev])
      setForm({ name: '', phone: '', time: '' })
    }

    setAddingLoading(false)
  }

  function handleCSVFile(file: File) {
    setCsvFile(file)
    setCsvPreview([])

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rawRows = results.data as Record<string, string>[]
        const parsed: CsvRow[] = rawRows.map((raw) => {
          const normalizedKeys: Record<string, string> = {}
          for (const key of Object.keys(raw)) {
            normalizedKeys[key.toLowerCase().trim()] = raw[key]
          }

          const name = (normalizedKeys['name'] ?? '').trim()
          const phoneRaw = (normalizedKeys['phone'] ?? '').trim()
          const time = (normalizedKeys['time'] ?? '').trim()
          const dateRaw = (normalizedKeys['date'] ?? '').trim()

          if (!name) {
            return { name, phone: phoneRaw, time, date: dateRaw, valid: false, error: 'Missing name' }
          }
          if (!time) {
            return { name, phone: phoneRaw, time, date: dateRaw, valid: false, error: 'Missing time' }
          }

          let normalizedPhone: string
          try {
            normalizedPhone = normalizePhone(phoneRaw)
          } catch {
            return { name, phone: phoneRaw, time, date: dateRaw, valid: false, error: 'Invalid phone number' }
          }

          // Validate date if provided
          if (dateRaw) {
            const isYMD = /^\d{4}-\d{2}-\d{2}$/.test(dateRaw)
            const isDMY = /^\d{2}\/\d{2}\/\d{4}$/.test(dateRaw)
            if (!isYMD && !isDMY) {
              return { name, phone: normalizedPhone, time, date: dateRaw, valid: false, error: 'Date must be YYYY-MM-DD or DD/MM/YYYY' }
            }
          }

          return { name, phone: normalizedPhone, time, date: dateRaw || undefined, valid: true }
        })

        setCsvPreview(parsed)
      },
    })
  }

  async function handleCSVImport() {
    const validRows = csvPreview.filter((r) => r.valid)
    if (validRows.length === 0) return

    setImportLoading(true)
    const { createClient } = await import('@/lib/supabase/client')
    const supabase = createClient()

    const inserts = validRows.map((r) => {
      let dateStr = tomorrow
      if (r.date) {
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(r.date)) {
          const [dd, mm, yyyy] = r.date.split('/')
          dateStr = `${yyyy}-${mm}-${dd}`
        } else {
          dateStr = r.date
        }
      }
      const appointment_at = new Date(`${dateStr}T${r.time}:00+05:30`).toISOString()
      return {
        clinic_id: clinicId,
        patient_name: r.name,
        patient_phone: r.phone,
        appointment_at,
        status: 'pending',
      }
    })

    const { data, error } = await supabase
      .from('reminders')
      .insert(inserts)
      .select('id, patient_name, patient_phone, appointment_at')

    if (!error && data) {
      setRows((prev) => [...prev, ...(data as Reminder[])])
    }

    setCsvPreview([])
    setCsvFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    setImportLoading(false)
  }

  async function handleSend() {
    setSending(true)
    setSendResult(null)

    try {
      const res = await fetch('/api/reminders/send', { method: 'POST' })
      if (res.ok) {
        const json = await res.json()
        setSendResult({ sent: json.sent ?? 0, failed: json.failed ?? 0 })
        setRows([])
      }
    } catch {
      // silent — result banner won't show
    }

    setSending(false)
  }

  async function handleDelete(id: string) {
    const { createClient } = await import('@/lib/supabase/client')
    const supabase = createClient()
    await supabase.from('reminders').delete().eq('id', id)
    setRows((prev) => prev.filter((r) => r.id !== id))
  }

  const validCsvCount = csvPreview.filter((r) => r.valid).length

  return (
    <div>
      {/* Top bar: card + send button */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '24px', marginBottom: '32px', flexWrap: 'wrap' }}>
        {/* Add Appointments card */}
        <div style={{
          background: '#fff', borderRadius: '16px',
          border: '1px solid rgba(26,31,54,0.08)', padding: '32px',
          flex: '1 1 480px', minWidth: '0',
        }}>
          <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#1A1F36', marginBottom: '20px' }}>
            Add Appointments
          </h2>

          {/* Tab switcher */}
          <div style={{ display: 'flex', gap: '0', marginBottom: '24px', borderBottom: '1px solid rgba(26,31,54,0.08)' }}>
            {(['manual', 'csv'] as const).map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setFormError(null) }}
                style={{
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  padding: '8px 16px', fontSize: '13px', fontWeight: 500,
                  color: tab === t ? '#2A9D8F' : '#9CA3AF',
                  borderBottom: tab === t ? '2px solid #2A9D8F' : '2px solid transparent',
                  marginBottom: '-1px',
                }}
              >
                {t === 'manual' ? 'Manual' : 'CSV Upload'}
              </button>
            ))}
          </div>

          {tab === 'manual' && (
            <form onSubmit={handleManualAdd}>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <div style={{ flex: '1 1 160px', minWidth: '0' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#9CA3AF', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Patient Name
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Priya Sharma"
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: '8px',
                      border: '1px solid rgba(26,31,54,0.15)', fontSize: '14px',
                      color: '#1A1F36', outline: 'none', background: '#FAFAF8',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div style={{ flex: '1 1 160px', minWidth: '0' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#9CA3AF', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="+91 98765 43210"
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: '8px',
                      border: '1px solid rgba(26,31,54,0.15)', fontSize: '14px',
                      color: '#1A1F36', outline: 'none', background: '#FAFAF8',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div style={{ flex: '0 1 140px', minWidth: '120px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: '#9CA3AF', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Time
                  </label>
                  <input
                    type="time"
                    value={form.time}
                    onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: '8px',
                      border: '1px solid rgba(26,31,54,0.15)', fontSize: '14px',
                      color: '#1A1F36', outline: 'none', background: '#FAFAF8',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div style={{ flexShrink: 0, paddingBottom: '0' }}>
                  <button
                    type="submit"
                    disabled={addingLoading}
                    style={{
                      background: addingLoading ? '#9CA3AF' : '#2A9D8F',
                      color: '#fff', borderRadius: '9999px',
                      padding: '10px 24px', fontSize: '14px',
                      fontWeight: 600, border: 'none',
                      cursor: addingLoading ? 'not-allowed' : 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {addingLoading ? 'Adding…' : 'Add'}
                  </button>
                </div>
              </div>

              {formError && (
                <p style={{ marginTop: '12px', fontSize: '13px', color: '#E05252' }}>{formError}</p>
              )}
            </form>
          )}

          {tab === 'csv' && (
            <div>
              <p style={{ fontSize: '12px', color: '#9CA3AF', marginBottom: '12px' }}>
                CSV headers: name, phone, time (optional: date in YYYY-MM-DD)
              </p>

              {/* Drop zone */}
              <div
                ref={dropZoneRef}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  const file = e.dataTransfer.files[0]
                  if (file) handleCSVFile(file)
                }}
                style={{
                  border: '2px dashed rgba(26,31,54,0.15)', borderRadius: '12px',
                  padding: '36px 24px', textAlign: 'center', cursor: 'pointer',
                  background: '#FAFAF8', marginBottom: '16px',
                  transition: 'border-color 0.15s',
                }}
              >
                <p style={{ fontSize: '14px', color: '#9CA3AF', margin: 0 }}>
                  {csvFile ? csvFile.name : 'Drop CSV here or click to upload'}
                </p>
                {!csvFile && (
                  <p style={{ fontSize: '12px', color: '#c4c9d4', marginTop: '6px' }}>
                    .csv files only
                  </p>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handleCSVFile(file)
                }}
              />

              {/* Preview table */}
              {csvPreview.length > 0 && (
                <div>
                  <div style={{ overflowX: 'auto', marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid rgba(26,31,54,0.08)' }}>
                          {['Name', 'Phone', 'Time', 'Status'].map((h) => (
                            <th key={h} style={{
                              padding: '10px 12px', textAlign: 'left',
                              fontSize: '11px', fontWeight: 600, color: '#9CA3AF',
                              textTransform: 'uppercase', letterSpacing: '0.04em',
                              whiteSpace: 'nowrap',
                            }}>
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {csvPreview.map((row, i) => (
                          <tr key={i} style={{ borderBottom: '1px solid rgba(26,31,54,0.05)' }}>
                            <td style={{ padding: '8px 12px', color: '#1A1F36' }}>{row.name || '—'}</td>
                            <td style={{ padding: '8px 12px', color: '#6F6F6F', fontFamily: 'monospace' }}>{row.phone || '—'}</td>
                            <td style={{ padding: '8px 12px', color: '#6F6F6F' }}>{row.time || '—'}</td>
                            <td style={{ padding: '8px 12px' }}>
                              {row.valid ? (
                                <span style={{ color: '#2A9D8F', fontWeight: 600 }}>✓</span>
                              ) : (
                                <span style={{ color: '#E05252', fontSize: '12px' }}>
                                  ✗ {row.error}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <button
                    onClick={handleCSVImport}
                    disabled={importLoading || validCsvCount === 0}
                    style={{
                      background: importLoading || validCsvCount === 0 ? '#9CA3AF' : '#2A9D8F',
                      color: '#fff', borderRadius: '9999px',
                      padding: '10px 24px', fontSize: '14px',
                      fontWeight: 600, border: 'none',
                      cursor: importLoading || validCsvCount === 0 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {importLoading ? 'Importing…' : `Import ${validCsvCount} valid row${validCsvCount !== 1 ? 's' : ''}`}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Send Reminders button */}
        <div style={{ flexShrink: 0, paddingTop: '4px' }}>
          <button
            onClick={handleSend}
            disabled={sending || rows.length === 0}
            style={{
              background: sending || rows.length === 0 ? '#9CA3AF' : '#2A9D8F',
              color: '#fff', borderRadius: '9999px',
              padding: '10px 24px', fontSize: '14px',
              fontWeight: 600, border: 'none',
              cursor: sending || rows.length === 0 ? 'not-allowed' : 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {sending ? 'Sending…' : 'Send Reminders'}
          </button>
        </div>
      </div>

      {/* Send result banner */}
      {sendResult && (
        <div style={{
          background: 'rgba(42,157,143,0.1)', border: '1px solid rgba(42,157,143,0.25)',
          borderRadius: '10px', padding: '12px 16px', marginBottom: '24px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          fontSize: '14px', color: '#2A9D8F',
        }}>
          <span>
            Sent {sendResult.sent} reminder{sendResult.sent !== 1 ? 's' : ''}.
            {sendResult.failed > 0 && (
              <span style={{ color: '#E05252', marginLeft: '8px' }}>{sendResult.failed} failed.</span>
            )}
          </span>
          <button
            onClick={() => setSendResult(null)}
            style={{
              background: 'transparent', border: 'none', cursor: 'pointer',
              fontSize: '16px', color: '#9CA3AF', padding: '0 4px', lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>
      )}

      {/* Appointments table */}
      {rows.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 24px' }}>
          <p style={{ fontSize: '15px', color: '#1A1F36', fontWeight: 500, marginBottom: '6px' }}>
            No appointments queued for tomorrow yet.
          </p>
          <p style={{ fontSize: '14px', color: '#9CA3AF' }}>Add them above.</p>
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid rgba(26,31,54,0.08)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(26,31,54,0.08)' }}>
                  {['Patient Name', 'Phone', 'Time', 'Action'].map((h) => (
                    <th key={h} style={{
                      padding: '14px 20px', textAlign: 'left',
                      fontSize: '12px', fontWeight: 600, color: '#9CA3AF',
                      textTransform: 'uppercase', letterSpacing: '0.04em',
                      whiteSpace: 'nowrap',
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid rgba(26,31,54,0.05)' }}>
                    <td style={{ padding: '14px 20px', color: '#1A1F36', fontWeight: 500 }}>
                      {r.patient_name}
                    </td>
                    <td style={{ padding: '14px 20px', color: '#6F6F6F', fontFamily: 'monospace' }}>
                      {r.patient_phone}
                    </td>
                    <td style={{ padding: '14px 20px', color: '#1A1F36', whiteSpace: 'nowrap' }}>
                      {format(new Date(r.appointment_at), 'h:mm a')}
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <button
                        onClick={() => handleDelete(r.id)}
                        style={{
                          background: 'transparent',
                          border: '1px solid rgba(26,31,54,0.12)',
                          borderRadius: '8px', padding: '6px 12px',
                          fontSize: '13px', color: '#E05252',
                          cursor: 'pointer',
                        }}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
