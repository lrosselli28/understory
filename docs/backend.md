# Backend

Supabase suits this project: one service covers sign-in, Postgres, row-level security and server functions, and it has a free tier. Resend sends the email. Check each provider's current pricing before launch.

## Set it up

1. Create a Supabase project and install its CLI. Link the project, then create the tables:

   ```bash
   supabase db push
   ```

2. In Supabase, under Authentication, set the Site URL to your site's address and add it to the redirect list. Set up custom SMTP too, because the built-in sender is only meant for testing.

3. Set the server secrets. These never go in the repository or in any `VITE_` variable:

   | Secret | Value |
   | --- | --- |
   | `SITE_URL` | The full address, including the repository path |
   | `RESEND_API_KEY` | From Resend, after verifying your domain |
   | `MAIL_FROM` | `Understory <digest@yourdomain>` |
   | `MAILING_ADDRESS` | A postal address, which US commercial email law requires |
   | `CRON_SECRET` | A long random string |

4. Deploy the functions:

   ```bash
   supabase functions deploy digest unsubscribe
   ```

5. Load the directory. Run this again after each change to `src/data/opportunities.ts`:

   ```bash
   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run seed
   ```

6. Schedule one POST a day to `/functions/v1/digest` with the header `Authorization: Bearer <CRON_SECRET>`. Supabase Cron can do this. The function decides who is due, and repeated runs on one day can't send twice.

7. In GitHub, under Settings, Secrets and variables, Actions, Variables, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Both are meant to be public. The database rules protect the data.

## Before real students use it

- Rewrite the Privacy page and the Student privacy section for schools in `src/pages/Info.tsx` first. It says nothing is sent to us, which stops being true once accounts or email are on.
- Get legal advice on minors' data: COPPA, New York's Child Data Protection Act and Education Law 2-d if schools take part. Publish a privacy policy and terms.
- Sign-up says 13 or older but doesn't verify age.
- Turn on database backups and error monitoring.
- Test the whole path with your own account: sign in on two devices, receive a digest, unsubscribe, delete the account.
