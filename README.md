# REFRESH Journal

The online version of Deb's REFRESH workbook: a private, phone-friendly journal
where each member signs in with their email and Deb can read every entry.

- **Members:** Today screen, daily habit check-ins, Part 1 and Part 2 food
  journals, My Blueprint, monthly reflections by group, road map, badges and
  certificate.
- **Coaches:** `/coach` shows who is journaling, who has gone quiet, each
  member's full journal, answers to one prompt side by side, and a CSV export.

## Where things live

| What | Where |
| --- | --- |
| Program dates, prompts, habits, badges | `src/content.js` (edit this each semester) |
| Database tables and privacy rules | `supabase/setup.sql` |
| Screens | `src/screens/` |

## Setup

1. **Supabase:** create a project, open SQL Editor, paste `supabase/setup.sql`
   and run it. Then add each coach's email:
   `insert into public.coaches (email) values ('coach@example.com');`
2. **Sign-in emails:** in Supabase > Authentication > Emails, edit the
   "Magic Link" template so it shows the code: `{{ .Token }}`. Supabase's
   built-in email is only for testing (a few emails an hour), so connect a real
   sender under Authentication > Emails > SMTP Settings before members join.
3. **Netlify:** import this repository. Under Site configuration > Environment
   variables, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Supabase >
   Project Settings > API), then redeploy.
4. In Supabase > Authentication > URL Configuration, set the Site URL to the
   Netlify address.

## Running locally on a computer

```
npm install
npm run dev
```

Locally, without a `.env` file, the app runs in **demo mode** and saves to the browser
only. Add `?today=2027-01-17` to any address to see the app as of another date.
