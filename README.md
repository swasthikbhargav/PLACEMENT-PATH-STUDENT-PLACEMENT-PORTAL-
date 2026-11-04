> AntiGravity handoff: start with START-HERE.md and HANDOFF.md. The practical academy revision is now integrated. Read HANDOFF.md for verified features, configuration requirements and remaining checks.

# PlacementPath
React + Vite + Tailwind CSS + Radix UI + Recharts frontend, Express + MongoDB/Mongoose backend. Lavender placement workspace for students and coordinators.

## Run the MERN app
Requires Node 20+ and MongoDB 7+ (local or Atlas).
1. `npm install`
2. Copy `.env.example` to `.env`. Set MONGODB_URI and a random JWT_SECRET (32+ characters). Keep VITE_API_URL set for connected mode.
3. `npm run seed` — idempotently creates 140 sample students (20 in each department), coordinator and sample drives without deleting existing data.
4. `npm run server` — API on port 4000.
5. In another terminal, `npm run dev` — app on http://localhost:4173.
6. `npm run build` produces dist. Serve dist using any static hosting and deploy the Express server separately. Configure CLIENT_ORIGIN and VITE_API_URL to their production origins before building.

## Demo logins
Student register numbers 61782323112001 through 61782323112140.
Coordinator: admin@placement.edu.
Seed password: Placement@123 (override SEED_PASSWORD before seeding a real environment).

## Preview versus connected mode
The hosted Sites preview is the Vite client in demo mode, without VITE_API_URL. It persists sample users, drives and applications in localStorage in the current browser. It is not secure multi-user authentication. Do not store real personal data in the preview. The Express server is included in source and is not running on Sites. No MongoDB credentials were supplied and the database integration was not exercised against a live instance.
Connected mode uses bcrypt hashes, signed expiring JWTs and server-side role guards. Public signup can only create students. Coordinator accounts are seeded administratively. Student profile updates cannot change role or register number. Admin can manage drives, students, learning content and materials. Eligibility is rechecked server-side. Duplicate applications are prevented with a unique database index.

## Features
- Student profiles and academics; resume PDF preview, extraction on the backend, structured education/experience/certification heuristics, detected skills and completeness checks.
- Company ranking uses eligibility (CGPA, department and zero backlogs) and exact skill overlap. This is explainable rule-based matching, not an AI model or ATS prediction.
- Drive creation/removal, eligible student count, applications and coordinator status updates.
- Analytics computed from the actual current sample/application records; no fabricated placements.
- 28 expanded topic workspaces with scored progress (see expansion details below).
- Scored MCQs, a question bank and 10 JavaScript coding labs with a two-second worker timeout.
- HR prompts with optional browser speech recognition, typed fallback and length-based practice tips. Recognition needs HTTPS/localhost, permission and compatible browser (typically Chrome/Edge). Browser provider may process speech; this app does not store audio. This is not AI interview scoring.
- Responsive layout, keyboard-accessible dialogs, reduced-motion support, empty states, error feedback and loading states.

## Limitations and production work
The deployed preview is a browser demo; deploy the supplied Express API and MongoDB to enable true multi-user functionality. No LLM provider or email service is configured. PDF files are parsed in the browser in the new resume flow or processed in server memory through the original upload endpoint; the analysis persists, but original PDFs are not retained between sessions. Coding runs in a browser worker for educational use; do not treat it as a hardened server-side judge. Academics are student-editable; institutional verification and approval would be needed for high-stakes eligibility. Real launch also requires account verification, password reset, institutional privacy policy, backup/monitoring and security review. All names and drives except the user-provided example profile are sample data; companies are not confirmed recruiters.

## September 2026 expansion
- 28 topic workspaces across DSA, programming, CS fundamentals, aptitude and communication. Each has a concept, worked example and a scored checkpoint. Ten topics also have a runnable JavaScript challenge (40 reference test cases).
- Removed manual completion actions. Topic percentage equals the best quiz score, or a 50/50 mean of quiz and code-test scores where a coding lab exists. Overall progress is the mean across all 28 topics. These are self-practice indicators, not proctored grades.
- 56 original practice MCQs, 12 speaking prompts, 10 coding problems and 28 downloadable text study guides. Company sets are NOT verified PYQs. Actual papers can be uploaded with source and year.
- Company demo list: Cognizant, Accenture, LTIMindtree, Infosys, Zentropy, Endava and Hexaware. Package, date and eligibility are sample data, not verified recruitment facts. The browser migrates the original demo list once; existing custom drives remain.
- Admin navigation has no Pipeline. Admins can edit/remove students, create/edit/remove companies and drives, upload PDF/TXT materials (2 MB each), publish notes, and remove resources. Removed student profiles lose sign-in access. Historical applications are preserved.
- New or not-yet-onboarded students open Resume studio first. Browser PDF text extraction works even in the static demo. Scanned PDFs need OCR or pasted text. Parsed skills can be corrected in My profile.
- Resume-based four-week roadmap and preparation readiness (20% resume completeness + 50% learning mastery + 30% best mock score). These metrics do not predict hiring outcomes.
- Study assistant retrieves relevant explanations from the built-in curriculum in demo mode. Real open-ended AI uses the server adapter below.
- Persistent light/dark themes and accessibility improvements. See ACCESSIBILITY.md for implementation, checked contrast pairs and remaining manual audits. No full conformance claim is made.

### Optional AI connection
Set AI_BASE_URL (HTTPS base URL for a chat-completions-compatible API), AI_MODEL and AI_API_KEY in the Express server environment. Example Gemini settings are in .env.example; Google currently documents its OpenAI-compatible endpoint and free-tier pricing for selected models, with quotas that vary by model and can change. Check the provider data-use terms before sending personal resumes; free-tier prompts may be used to improve provider products. Never add secrets to a VITE_ variable. `POST /api/assistant` uses this service when configured; otherwise it returns the built-in study-guide response. `POST /api/resume/text` requests additional AI roadmap advice only when useAI is true. The resume UI asks the student to opt in before sending resume text to that configured provider. Provider failures fall back to rules with a visible notice. No AI key is included, configured or tested in this delivery.

The Sites URL still serves a browser-local demo, not the Express server. Set VITE_API_URL to your deployed Express origin plus `/api`, configure MongoDB, run `npm run seed`, and build the client to connect shared multi-user storage. Updated seed adds the new companies and guides without deleting existing production records. The existing server `/api/applications/:id` update route remains admin-protected for compatibility, although Pipeline has been removed from the UI.

### Verification
`node tests/preparation.test.mjs` checks curriculum integrity, all 40 coding reference cases, progress math, roadmap/tutor retrieval, role guards, material mutations and company/student editing. It uses isolated in-memory browser-storage fixtures. MongoDB and external AI integration tests were not run because no service credentials were supplied.
