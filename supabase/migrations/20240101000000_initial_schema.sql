CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- clinics
CREATE TABLE clinics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  sheet_url text NOT NULL,
  reminder_time time DEFAULT '18:00',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "clinics_select_own" ON clinics
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "clinics_insert_own" ON clinics
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "clinics_update_own" ON clinics
  FOR UPDATE USING (auth.uid() = user_id);

-- reminders
CREATE TABLE reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  patient_name text NOT NULL,
  patient_phone text NOT NULL,
  appointment_at timestamptz NOT NULL,
  message_sent_at timestamptz,
  whatsapp_message_id text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "reminders_select_own_clinic" ON reminders
  FOR SELECT USING (
    clinic_id IN (
      SELECT id FROM clinics WHERE user_id = auth.uid()
    )
  );

-- replies
CREATE TABLE replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reminder_id uuid NOT NULL REFERENCES reminders(id) ON DELETE CASCADE,
  raw_message text,
  reply_type text CHECK (reply_type IN ('confirmed', 'reschedule', 'unknown')),
  received_at timestamptz DEFAULT now()
);

ALTER TABLE replies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "replies_select_own_clinic" ON replies
  FOR SELECT USING (
    reminder_id IN (
      SELECT r.id
      FROM reminders r
      JOIN clinics c ON r.clinic_id = c.id
      WHERE c.user_id = auth.uid()
    )
  );

-- Indexes
CREATE INDEX idx_reminders_clinic_id ON reminders(clinic_id);
CREATE INDEX idx_reminders_status ON reminders(status);
CREATE INDEX idx_reminders_appointment_at ON reminders(appointment_at);
CREATE INDEX idx_replies_reminder_id ON replies(reminder_id);
