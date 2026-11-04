# PlacementPath — drive tracking update

Baseline: the uploaded `PLACEMENT PATH DEMO FINAL !.zip`, not a previous generated ZIP.

## Where to use the features

- Coordinator → Manage drives → **Post New Drive**. Existing company/role/date/academic criteria stay in the same form. Add eligibility notes and an optional Google Forms responder URL.
- Coordinator → a company card → **Manage registrations**. The existing kanban is now a shared component with Applied, Shortlisted, Interview, Selected and Rejected columns. Search by name, register number or department.
- **Move to next stage** and **Mark eliminated** open a confirmation dialog requiring a round name. The current timestamp and result are appended to the history.
- Eliminated and selected applications are terminal: neither the interface nor the backend accepts further progression. Concurrent coordinator updates use the previous status as a condition to prevent lost history.
- **Export to Excel** downloads all registrations for this drive (not just the current search results) with six columns: name, register number, email, resume score, current stage, eliminated status. Register numbers remain text, preserving all digits. Empty drives produce a header-only workbook.
- Student → Company matches → Details → open the Google Form, submit it externally, then check “I have submitted this Google Form” and confirm registration. This is explicitly a student-confirmed record, not verified form submission. Drives without a form keep the existing in-app registration path.
- Student → **My roadmap → Company history** shows all drives, every recorded round, and selected/rejected/in-progress outcomes. **Preparation plan** remains the default tab and preserves the original learning roadmap.
- **My applications** reuses the same board in read-only mode. Existing homepage, back navigation, themes, resumes, learning, practice, certificates, student management and separate tab sessions remain.

## Backend changes

The existing `Drive` and `Application` collections are extended; no parallel collection or model is created.

Drive adds `eligibilityCriteria` and `googleFormUrl`. Forms must be HTTPS responder links on `docs.google.com/forms/.../viewform` or short links on `forms.gle`. Hostnames, credentials and paths are checked server-side as well as in the browser. Iframe HTML and editor links are rejected; the UI uses an external link rather than embedding.

Application keeps the existing `status` field and extends its enum with Interview and Rejected. Adds `history[{roundName,date,result}]`, `isEliminated`, `eliminatedAtRound`, registration source, and contact/resume-score snapshots for records whose student profile is later removed.

| Route | Access | Purpose |
|---|---|---|
| POST /api/drives | Existing coordinator guard | Post drive, including Google Form and eligibility notes |
| PATCH /api/drives/:id | Existing coordinator guard | Update the same Drive document |
| POST /api/applications | Student | Register; require explicit confirmation for external-form drives |
| GET /api/applications | Existing ownership filter | Student history or all coordinator applications |
| PATCH /api/applications/:id | Existing coordinator guard | Append a round and move exactly one stage, or eliminate |
| GET /api/drives/:id/applications | Existing coordinator guard | List registrations for one drive |
| GET /api/drives/:id/applications/export | Existing coordinator guard | Download an actual XLSX binary |

JWT middleware and the existing `admin` role-check function are byte-for-byte unchanged. No database migration is required; new fields have defaults. Legacy applications retain their stage and receive a clearly labeled existing-stage history entry using their original application timestamp; earlier round dates were not recorded and cannot be reconstructed.

## Deployment and fallback

The uploaded project does **not** contain an in-memory MongoDB backend fallback. It contains an Express/Mongoose backend and a browser-local demo API in `client/src/api.js`. Both paths are extended consistently. No new runtime database or fallback is introduced.

The Sites deployment preserves that browser-local demo architecture. Data syncs across tabs in the same browser/origin; it is not a shared multi-device MongoDB deployment. The downloadable MERN source exposes the real coordinator-only routes and Excel endpoint when Express and MongoDB are running. Google Form submissions are not automatically imported; this would require a separate authorized Forms/Sheets integration.

The new `mongodb-memory-server-core` development dependency is used only by the optional integration test. It does not change the runtime backend or download a MongoDB binary during normal npm installation.

## Run

Browser demo: `npm install`, then `npm run dev`.

Connected MERN: copy `.env.example` to `.env`, configure MongoDB/JWT, run `npm run seed`, `npm run server`, and `npm run dev` in a second terminal. Existing setup instructions still apply. No external AI service or compiler is newly enabled.

## Verification

Passed:
- `node tests/drive-tracking.test.mjs`: URL validation, next-stage/terminal rules, legacy records, Mongoose schema validation, workbook round trip, text register numbers, demo role restrictions, duplicate registration, external-form confirmation and separate session behavior.
- Existing `preparation`, `academy`, `final-formats`, and `shared-sync` test suites. Two old test fixtures were updated to provide sessionStorage, matching the already-existing two-tab feature.
- Production Vite build and Node syntax checks.
- Direct source comparison verifies JWT middleware/admin guard are unchanged.

Limitations:
- `node tests/drive-api.test.mjs` is included for integration testing against an isolated temporary MongoDB. It could not run here because this environment prevents the MongoDB process from starting (`open: Operation not permitted`). MongoDB 7 and the default runtime both encountered the environment restriction. Run this test on your development machine before using real student records.
- Interactive browser QA could not run because the managed preview was blocked by the browser environment. No full browser/accessibility certification is claimed.

## Exactly which project files changed

### Added
- `client/src/DriveTracking.jsx` — shared application board, drive registration view, external-form action and student history timeline/tabs.
- `shared/driveTracking.js` — shared validation, registration snapshots, stage transitions and export row mapping.
- `shared/registrationWorkbook.js` — ExcelJS workbook generation shared by backend and browser demo.
- `tests/drive-tracking.test.mjs` — executable state, schema, demo and workbook checks.
- `tests/drive-api.test.mjs` — Express/JWT/MongoDB HTTP integration test for local execution.
- `CHANGES-DRIVE-TRACKING.md` — this review guide and exact file list.

### Modified
- `client/src/main.jsx` — connect the shared board, company registration action, post-drive fields and roadmap tabs to existing navigation.
- `client/src/api.js` — extend the existing demo fallback and add authenticated XLSX downloads.
- `client/src/style.css` — additive responsive light/dark tracking and timeline styles.
- `server/models.js` — extend existing Drive and Application schemas.
- `server/index.js` — extend existing routes and add per-drive registration/export routes using existing authorization.
- `package.json` — ExcelJS runtime dependency and isolated MongoDB test dependency.
- `package-lock.json` — matching dependency lock.
- `scripts/package-source.py` — optional output filename, exclude old nested project ZIPs/runtime metadata, verify new files in source archive.
- `tests/academy.test.mjs` — supply missing sessionStorage test fixture.
- `tests/final-formats.test.mjs` — supply missing sessionStorage test fixture.

### Removed
None of the uploaded project source files or existing student dashboard sections were removed.

Generated build output and Sites' existing hosting metadata are deployment artifacts, not application changes relative to the uploaded ZIP. Previous generated project ZIPs are excluded from the new downloadable source ZIP to avoid confusing nested copies.
