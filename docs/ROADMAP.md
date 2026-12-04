# Roadmap

## Now · CSA

- [x] Study app for the CSA exam (sessions, spaced reviews, practice exams, progress, labs)
- [x] Accounts with Supabase and access codes per class
- [x] Content and progress stored in Supabase with row level security
- [x] Deploy on GitHub Pages
- [x] Account menu: change password, privacy, delete account
- [x] Opt-in global ranking
- [x] Certification picker in the sidebar

## Next · more certificatio## Done · CAD

- [x] Certification picker and a strip at the top of every page, with a color and emblem per
      certification
- [x] Progress, practice exams, labs and ranking per certification (local keys `cad2…`, synced
      documents `cad:…`)
- [x] Exam page and practice exam built from each certification's blueprint
- [x] CAD content: the merged question bank, notes based on the official documentation, topic
      descriptions and 30 labs
- [x] Class codes give every active certification (`access_codes.extra_certs`)

## Next

1. **Illustrations for the CAD labs**, like the CSA ones.
2. **Paid access** – a checkout for people outside a class; a Supabase Edge Function receives the
   payment confirmation and adds an `entitlements` row with `source = 'purchase'`.

 for teachers (progress of the class, without personal answers)
- Offline mode (installable web app)
