# Two requested fixes

- Restored the missing ContentManager render for coordinator → Content studio. Its existing Sections, Homepage, Learning notes, Practice tasks and Publish changes functions remain unchanged. The admin-only condition is preserved.
- A one-time browser demo migration sets the main student account (61782323112001) to two registrations, leaving the other companies available for the presentation. Other students' registration records are untouched. Subsequent manual registrations are preserved; logging in again does not reset them. In an existing demo, the first two registrations for active companies are retained and excess registrations for this specific demonstration account are removed, as requested. In a fresh demo the two companies are Cognizant and Accenture.

Source modified: client/src/main.jsx, client/src/api.js, shared/companyExperiences.js, tests/drive-tracking.test.mjs.
Added: tests/presentation-demo.test.mjs and this review note.
Generated: refreshed dist build and source ZIP downloads.

The MongoDB backend, language choices, materials downloads, styles, homepage and independent-tab session handling are unchanged. This setup is specific to the browser demo; it does not delete database records.

Verification: presentation demo regression test (two starting registrations, preservation of other students, a third registration retained after refresh, coordinator content publishing, student access denied), existing drive-tracking regression test and production build. Browser visual verification remains unavailable in this managed environment.
