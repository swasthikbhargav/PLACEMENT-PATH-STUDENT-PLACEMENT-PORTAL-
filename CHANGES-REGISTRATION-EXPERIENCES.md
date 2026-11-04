# Registration, company experiences and focused coding workspace

## What changed
- Company registration now shows a prefilled, validated basic-details form. Name, register number, email, department, branch, section, CGPA, 10th percentage and 12th percentage are stored as an application snapshot. Academic eligibility and drive deadlines are still checked. No resume score appears in the registration table or Excel export.
- The coordinator's existing drive view now has Student details and Round tracking views. Excel includes basic details, current stage, elimination status and a demo label. Existing application records and terminal-stage protections remain intact.
- Browser demo initialization adds up to 20 clearly labelled synthetic registrations per sample company once. It preserves existing registrations and reserves student 61782323112001 for demonstrating a new registration. Deleted drives are not restored by this migration. MongoDB demo registration seeding is opt-in: `node server/seed.js --demo-registrations` after configuring the existing `.env`. It only uses known sample student email addresses and preserves existing applications.
- My roadmap keeps Preparation plan and adds Company experiences and My drive progress. Company details show expandable sample senior stories, round outcomes, difficulties and practice advice. All stories are illustrative synthetic content, NOT verified alumni records or official employer processes.
- Practice has Hide/Show question map and problem details controls; the editor stays mounted so toggling panels keeps code. Runtime details collapse separately. Language selection and execution paths are unchanged.
- Resume parsing conservatively extracts explicitly labelled 10th/12th percentages. Missing values must be reviewed in registration. No fabricated resume marks.

## Google Forms boundary
The coordinator can still attach a validated Google Forms link. The app registration form directly stores details in PlacementPath. Google Form responses are not imported, autofilled or submitted automatically. External forms remain separate and optional in the app; coordinators can instruct students to complete one when required.

## Preserved
Homepage, themes, back navigation, materials and certificate downloads, DSA language choices, learning formats, authentication middleware, role guards, per-tab sessionStorage logins, shared data refresh and previous round history are retained. Resume analysis itself still has its original score; removal is limited to registration/export as requested.

## Source files added
- shared/companyExperiences.js
- tests/registration-details.test.mjs
- CHANGES-REGISTRATION-EXPERIENCES.md

## Source files modified
- client/src/AcademyUI.jsx
- client/src/CodeStudio.jsx
- client/src/DriveTracking.jsx
- client/src/api.js
- client/src/main.jsx
- client/src/style.css
- server/index.js
- server/models.js
- server/seed.js
- shared/academy.js
- shared/data.js
- shared/driveTracking.js
- shared/registrationWorkbook.js
- tests/drive-tracking.test.mjs
- tests/drive-api.test.mjs

Generated output: dist/index.html and hashed dist/assets bundles were rebuilt; public/placement-path-antigravity.zip and public/placement-path-antigravity-latest.zip, and their dist copies, were refreshed. No dependency changes.

## Verification
Passed: production Vite build; registration-details, drive-tracking, shared-sync, preparation, academy and final-formats tests; server syntax checks. Excel tests open the generated workbook and verify 20 rows, marks, text register numbers and no resume score. Existing tests cover session isolation, permissions, stage transitions and learning/download behavior.
Browser visual inspection remains blocked by the managed preview environment (ERR_BLOCKED_BY_CLIENT). The live Mongo integration test is provided but was not rerun: its Mongo binary cannot start in this environment. Run `node tests/drive-api.test.mjs` locally for live Express/JWT/MongoDB verification.

## Demo presentation
1. Open the website in two tabs. Sign in as student 61782323112001 in one and admin@placement.edu in the other. Existing sample password: Placement@123.
2. Coordinator: Manage drives → Manage registrations → Student details → Export to Excel. Sample companies have 20 synthetic registrations on a fresh demo.
3. Student: Company matches → Details. Expand senior experiences, then review and submit the basic registration form for an eligible open drive.
4. Coordinator: the shared-data refresh displays the new row. Round tracking retains the move/eliminate controls.
5. Student: My roadmap → Company experiences for senior guidance; My drive progress for their own recorded rounds.
6. Question bank → DSA: use Hide/Show controls and verify the language selector and editor remain available.

The hosted Sites version uses the existing browser-local demo mode. The ZIP includes the Express/MongoDB backend for local running or backend hosting; Sites does not itself host that Express server.
