ALTER TABLE clinics DROP COLUMN IF EXISTS sheet_url;

CREATE POLICY "reminders_insert_own_clinic" ON reminders
  FOR INSERT WITH CHECK (
    clinic_id IN (SELECT id FROM clinics WHERE user_id = auth.uid())
  );

CREATE POLICY "reminders_update_own_clinic" ON reminders
  FOR UPDATE USING (
    clinic_id IN (SELECT id FROM clinics WHERE user_id = auth.uid())
  );

CREATE POLICY "reminders_delete_own_clinic" ON reminders
  FOR DELETE USING (
    clinic_id IN (SELECT id FROM clinics WHERE user_id = auth.uid())
  );

CREATE INDEX IF NOT EXISTS idx_reminders_status_appt ON reminders(status, appointment_at);
