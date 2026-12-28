# Backend

Supabase suits this project: one service covers sign-in, Postgres, row-level security and server functions, and it has a free tier. Resend sends the email. Claude runs the advisor. Check each provider's current pricing before launch.

## Set it up

1. Create a Supabase project and install its CLI. Link the project, then create the tables:

   ```bash
   supabase db push
   ```

2. In Supabase, under Authentication, set the Site URL to your site's address and add it to the redirect list. Set up custom SMTP too, because the built-in sender is only meant for testing.

3. Set the server secrets. These never go in the repository or in any `VITE_` variable:

   | Secret | Value |
   | --- | --- |
   | `ANTHROPIC_API_KEY` | From the Claude Console. Set a monthly spend limit there |
   | `SITE_ORIGIN` | `https://yourname.github.io`, with no path |
   | `SITE_URL` | The full address, including the repository path |
   | `RESEND_API_KEY` | From Resend, after verifying your domain |
   | `MAIL_FROM` | `Understory <digest@yourdomain>` |
   | `MAILING_ADDRESS` | A postal address, which US commercial email law requires |
   | `CRON_SECRET` | A long random string |
   | `ADVISOR_DAILY_LIMIT` | Optional. Messages per student per day, 25 by default |

4. Deploy the functions:

   ```bash
   supabase functions deploy advisor digest unsubscribe
   ```

5. Load the directory. Run this again after each change to `src/data/opportunities.ts`:

   ```bash
   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run seed
   ```

6. Schedule one POST a day to `/functions/v1/digest` with the header `Authorization: Bearer <CRON_SECRET>`. Supabase Cron can do this. The function decides who is due, and repeated runs on one day can't send twice.

7. In GitHub, under Settings, Secrets and variables, Actions, Variables, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Both are meant to be public. The database rules protect the data.

## The advisor

The site sends a question and a summary of the plan. The summary leaves out the student's name and school. The function checks sign-in, enforces the daily limit, and streams the reply. If it fails or the limit is reached, the on-device guide answers and is labelled as such.

- The function uses `claude-opus-5-6` at low effort with a 4,000-token ceiling. The model needs 30-day data retention on your Anthropic account.
- `fallbacks: "default"` is on. If a safety check declines a request, another Claude model may answer it.
- Messages about self-harm or abuse get a fixed reply with 988 and never wait on a model.

## Before real students use it

- Rewrite the Privacy page and the Student privacy section for schools in `src/pages/Info.tsx` first. It says nothing is sent to us, which stops being true once accounts, email or the Claude advisor are on.
- Get legal advice on minors' data: COPPA, New York's Child Data Protection Act and Education Law 2-d if schools take part. Publish a privacy policy and terms.
- Sign-up says 13 or older but doesn't verify age.
- Turn on database backups and error monitoring.
- Test the whole path with your own account: sign in on two devices, receive a digest, unsubscribe, delete the account.
