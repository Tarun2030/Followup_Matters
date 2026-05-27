interface SendWhatsAppReminderParams {
  to: string
  patientName: string
  clinicName: string
  appointmentTime: string
  phoneNumberId?: string
  accessToken?: string
}

export async function sendWhatsAppReminder(
  params: SendWhatsAppReminderParams
): Promise<{ messageId: string }> {
  const token = params.accessToken ?? process.env.WHATSAPP_TOKEN
  const phoneNumberId = params.phoneNumberId ?? process.env.WHATSAPP_PHONE_NUMBER_ID

  if (!token || !phoneNumberId) {
    throw new Error(
      `WhatsApp credentials missing for clinic "${params.clinicName}". Add Phone Number ID and Access Token in clinic settings.`
    )
  }

  const body = `Hi ${params.patientName}, your appointment at ${params.clinicName} is confirmed for tomorrow at ${params.appointmentTime}. Reply YES to confirm or NO to reschedule.`

  const response = await fetch(
    `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: params.to,
        type: 'text',
        text: { body },
      }),
    }
  )

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(
      `WhatsApp API error ${response.status}: ${JSON.stringify(error)}`
    )
  }

  const data = await response.json()
  const messageId = data?.messages?.[0]?.id

  if (!messageId) {
    throw new Error('WhatsApp API returned no message ID')
  }

  return { messageId }
}
