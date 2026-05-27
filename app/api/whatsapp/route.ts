// SECURITY: Meta does not send X-Hub-Signature-256 on free-tier webhooks.
// For production, add HMAC-SHA256 signature verification using your app secret.

import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const mode = searchParams.get('hub.mode')
  const token = searchParams.get('hub.verify_token')
  const challenge = searchParams.get('hub.challenge')

  if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 })
  }

  return new NextResponse('Forbidden', { status: 403 })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const message = body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]
    if (!message) {
      return NextResponse.json({ received: true }, { status: 200 })
    }

    const from: string = message.from
    const rawMessage: string = message.text?.body ?? ''
    const upper = rawMessage.toUpperCase().trim()

    let replyType: 'confirmed' | 'reschedule' | 'unknown'
    if (upper.includes('YES')) {
      replyType = 'confirmed'
    } else if (upper.includes('NO')) {
      replyType = 'reschedule'
    } else {
      replyType = 'unknown'
    }

    const supabase = createServiceClient()

    const { data: reminder } = await supabase
      .from('reminders')
      .select('id')
      .eq('patient_phone', from)
      .eq('status', 'sent')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (!reminder) {
      return NextResponse.json({ received: true }, { status: 200 })
    }

    await supabase.from('replies').insert({
      reminder_id: reminder.id,
      raw_message: rawMessage,
      reply_type: replyType,
    })

    return NextResponse.json({ received: true }, { status: 200 })
  } catch (err) {
    console.error('WhatsApp webhook error:', err)
    return NextResponse.json({ received: true }, { status: 200 })
  }
}
