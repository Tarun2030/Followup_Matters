import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { sendWhatsAppReminder } from '@/lib/whatsapp'
import { tomorrowISTRange, formatAppointmentTime } from '@/lib/time'

interface ReminderRow {
  id: string
  patient_name: string
  patient_phone: string
  appointment_at: string
}

export async function POST() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: clinic } = await supabase
    .from('clinics')
    .select('id, name, phone_number_id, whatsapp_access_token')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!clinic) {
    return NextResponse.json({ error: 'Clinic not found' }, { status: 404 })
  }

  const { start, end } = tomorrowISTRange()

  const { data: reminders, error: queryError } = await supabase
    .from('reminders')
    .select('id, patient_name, patient_phone, appointment_at')
    .eq('clinic_id', clinic.id)
    .eq('status', 'pending')
    .gte('appointment_at', start)
    .lt('appointment_at', end)

  if (queryError) {
    return NextResponse.json({ error: queryError.message }, { status: 500 })
  }

  let sent = 0
  let failed = 0

  for (const reminder of (reminders ?? []) as ReminderRow[]) {
    const appointmentTime = formatAppointmentTime(reminder.appointment_at)

    try {
      const { messageId } = await sendWhatsAppReminder({
        to: reminder.patient_phone,
        patientName: reminder.patient_name,
        clinicName: clinic.name,
        appointmentTime,
        phoneNumberId: clinic.phone_number_id ?? undefined,
        accessToken: clinic.whatsapp_access_token ?? undefined,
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

  return NextResponse.json({ sent, failed })
}
