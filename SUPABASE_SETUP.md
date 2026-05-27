# Supabase Setup

## 1. Create a Supabase project

Go to https://app.supabase.com → New project. Note your project ref from the URL:
`https://app.supabase.com/project/YOUR_PROJECT_REF`

## 2. Install Supabase CLI

```bash
npm install supabase --save-dev
```

## 3. Link the project

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
```

## 4. Apply migrations

```bash
npx supabase db push
```

This applies both migrations:
- `20240101000000_initial_schema.sql` — clinics, reminders, replies + RLS
- `20240101000001_add_user_role.sql` — profiles table + auto-insert trigger

## 5. Set environment variables

In your `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
WHATSAPP_TOKEN=your_meta_whatsapp_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_VERIFY_TOKEN=a_random_secret_you_choose
GOOGLE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}  ← stringified JSON
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

Find anon key and service role key: Supabase Dashboard → Settings → API.

## 6. Google Service Account

1. Google Cloud Console → Create project → Enable Google Sheets API
2. IAM → Service Accounts → Create → Download JSON key
3. Stringify the JSON and paste as `GOOGLE_SERVICE_ACCOUNT_KEY`
4. Share each clinic's Google Sheet with the service account email (Viewer)

## 7. Meta WhatsApp Webhook

In Meta Developer Console:
- Webhook URL: `https://your-domain.com/api/whatsapp`
- Verify Token: same value as `WHATSAPP_VERIFY_TOKEN`
- Subscribe to: `messages`

## 8. Deploy Edge Function (cron)

```bash
npx supabase functions deploy send-reminders
```

Then in Supabase Dashboard → Edge Functions → send-reminders → Schedule:
- Cron: `0 12 * * *` (6 PM IST = 12:30 UTC)

Set function secrets in Dashboard → Edge Functions → Secrets:
- `NEXT_PUBLIC_APP_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

## 9. Run locally

```bash
npm run dev
```

Open http://localhost:3000
