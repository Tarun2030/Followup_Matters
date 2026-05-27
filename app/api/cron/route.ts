import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { sendWhatsAppReminder } from '@/lib/whatsapp'
import { tomorrowISTRange, formatAppointmentTime } from '@/lib/time'

interface ReminderRow {
  id: string
  patient_name: string
  patient_phone: string
  appointment_at: string
  clinics: {
    name: string
    is_active: boolean
    phone_number_id: string | null
    whatsapp_access_token: string | null
  }
}

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { start, end } = tomorrowISTRange()
  const supabase = createServiceClient()

  const { data: reminders, error: queryError } = await supabase
    .from('reminders')
    .select('id, patient_name, patient_phone, appointment_at, clinics!inner(name, is_active, phone_number_id, whatsapp_access_token)')
    .eq('status', 'pending')
    .gte('appointment_at', start)
    .lt('appointment_at', end)
    .eq('clinics.is_active', true)

  if (queryError) {
    return NextResponse.json({ error: queryError.message }, { status: 500 })
  }

  let sent = 0
  let failed = 0
  const total = (reminders ?? []).length

  for (const reminder of (reminders ?? []) as unknown as ReminderRow[]) {
    const clinicName = reminder.clinics.name
    const appointmentTime = formatAppointmentTime(reminder.appointment_at)

    try {
      const { messageId } = await sendWhatsAppReminder({
        to: reminder.patient_phone,
        patientName: reminder.patient_name,
        clinicName,
        appointmentTime,
        phoneNumberId: reminder.clinics.phone_number_id ?? undefined,
        accessToken: reminder.clinics.whatsapp_access_token ?? undefined,
      })

      await supabase
        .from('reminders')
        .update({
          status: 'sent',
          message_sent_at: new Date().toISOString(),
          whatsapp_message_id: messageId,
        })
        .eq('id', reminder.id)

      sent++
    } catch (err) {
      console.error(`Failed to send reminder ${reminder.id}:`, err)

      await supabase
        .from('reminders')
        .update({ status: 'failed' })
        .eq('id', reminder.id)

      failed++
    }
  }

  return NextResponse.json({ ok: true, sent, failed, total })
}
