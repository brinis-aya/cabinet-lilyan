# Lilyan Gestion

The app the doctor and her assistant use to run the clinic: agenda, patient files and the till (payments, expenses, totals). It works in French and Arabic.

- Live: https://brinis-aya.github.io/cabinet-lilyan/gestion/
- The public site does not link to it, and search engines are told not to list it.
- While `config.js` is empty, the app runs in **demo mode**. Everything stays in that one browser, and the sample data can be wiped from Réglages.

## Connect the real database (Supabase, free) — about 10 minutes

1. Create an account at https://supabase.com, then a **New project**.
   - Region: **Frankfurt (eu-central-1)**, the closest to Algeria.
   - Keep the database password somewhere safe.
2. Open **SQL Editor → New query**, paste all of `schema.sql`, then click **Run**.
3. Open **Authentication → Sign In / Providers** and turn **OFF** "Allow new users to sign up".
4. Open **Authentication → Users → Add user → Create new user**.
   - Create one user for the doctor and one for the assistant, with an email and a password.
   - Tick "Auto confirm".
5. Back in the **SQL Editor**, run these two lines, putting in the real emails:
   ```sql
   insert into staff (user_id, name) select id, 'Dr Hidour' from auth.users where email = 'EMAIL_DOCTEUR';
   insert into staff (user_id, name) select id, 'Assistante' from auth.users where email = 'EMAIL_ASSISTANTE';
   ```
6. Open **Project Settings → API**.
   - Copy the **Project URL** and the **publishable / anon** key into `config.js`.
   - **Never** use the `service_role` / secret key there.
7. Commit and push. Both of them can now log in from any phone or PC.

Only accounts listed in `staff` can read or write anything. Row Level Security is on for every table.

## Good to know

- **Inactivity pause:** a free Supabase project pauses after about 1 week with no activity. Using the app daily keeps it awake. If it does pause, click "Restore" in the dashboard.
- **Backups:** free-tier backups can't be downloaded. Use **Réglages → Exporter** and **Caisse → Exporter** regularly (CSV files that open in Excel).
- **Amounts:** stored as whole dinars.
- **Times:** shown in Algeria time (UTC+1).
- **Patient data:** patient notes are health data. Algerian law 18-07 on personal data applies, so ask the doctor whether a declaration to the ANPDP is needed.
