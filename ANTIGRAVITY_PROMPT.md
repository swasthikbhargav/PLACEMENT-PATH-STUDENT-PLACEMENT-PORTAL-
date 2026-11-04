> FINAL SCOPE — 24 September 2026. Read CHANGES-V4.md and HANDOFF.md first; this overrides older practice-format instructions below. DSA is code-only. Aptitude is exactly 15 mixed sets of 50 MCQs (25 types per set), no typed answers. CN, CC, OOPs and OS are MCQ-only, with 50 concise illustrated study concepts per subject. SQL combines 25 executable query exercises and 25 MCQs per set and has 50 study concepts. English/HR supports actual voice recording, playback/download and optional transcription. Preserve the reference-inspired block, asymmetrical and two-column layouts. Admin Students starts with CSE, AIML, CSD, IT, AIDS, EEE and ECE department cards; each opens names/register numbers. There are 63 sample students (9 per department). Do not revert to free-response CS exercises or a notebook-like topic wall. Browser and live-service QA are still required.

> Updated source: read CHANGES-V3.md and HANDOFF.md first. The academy, homepage, PDFs and content controls have now been integrated. Audit current files rather than assuming the earlier draft status. Continue from this state and preserve user edits.

# AntiGravity build, repair and design prompt

You are my senior full-stack engineer, product designer, accessibility reviewer and QA engineer. Work directly on this existing project until the core student and coordinator journeys work end to end. Do not only give suggestions, produce screenshots, or make a decorative frontend with fake buttons.

## First: understand the real handoff

Read START-HERE.md, HANDOFF.md, README.md, ACCESSIBILITY.md and package.json before editing. Inspect the source, run the app and confirm the baseline. This repository contains a working earlier version plus newer, unfinished academy components. Their presence does NOT mean they are integrated or tested. In particular, audit AcademyUI.jsx, CodeStudio.jsx, runner.worker.js, pdf.js, academy.js and handbooks.js before wiring them in. HANDOFF.md lists their exact status. Preserve useful existing work and fix or replace weak parts. Do not blindly claim every requirement is already implemented.

Keep React + Vite, Tailwind/Radix UI, Express/Node, MongoDB/Mongoose, JWT and bcrypt. Refactor the oversized main.jsx into organized routes, layouts, pages, hooks, services and reusable components. Keep a working package.json at the project root and preserve install/build commands. Use real server authorization; hiding a button is not authorization. Retain a clearly labeled demo mode, but also make connected MERN mode work.

## Product goal

This is a **student placement-readiness platform** for an Indian college. The main journey is:

Homepage → sign up/login → upload resume → automatically prepared profile → personalized topic roadmap → learn → write code/SQL and solve problems → take a topic assessment → receive a percentage-based downloadable certificate → review readiness and improve.

The product must help a student answer: What should I learn next? What can I already do? What should I practice? Where did I make mistakes? How ready am I for a placement interview?

It must not feel like a pile of notebook paragraphs, unrelated cards, or an MCQ dump. Learning, practical coding, SQL and core concepts are the focus. Use LeetCode/CodeChef/GeeksforGeeks and IndiaBIX as interaction inspiration only. Do not copy their branding, scrape copyrighted question banks, or imply affiliation.

## 1. Audit and implement, not just redesign

Inventory every screen, button, form, route, API request, database model and dependency. Identify console errors, broken navigation, missing endpoints, fake responses, stale state, invalid forms, layout overflow, authentication leaks and role bugs. Write a short prioritized issue list, then fix it. Keep the existing working application available while refactoring. Use sensible defaults; ask me only for essential external credentials or a decision that cannot be safely inferred.

Do not finish until the critical journeys are implemented or a specific external blocker is documented. Never substitute a toast saying “success” for a real saved action.

## 2. Visual direction and homepage

Create a cohesive, professional lavender/violet identity with restrained blue/teal accents, strong readable text, attractive typography, generous spacing and consistent components. Preserve light and dark themes across every page, editor, modal, chart, form and loading state. Use semantic color tokens rather than isolated hard-coded colors. The style should feel designed by a person and suitable for a real product demo.

Build a responsive, scrolling public homepage as the first page for visitors to the root URL. Include:
- A concise value proposition and Get started, Login and Sign up actions.
- The problems: scattered preparation resources, unclear next steps, weak practical feedback and manual placement tracking.
- The student journey: resume → roadmap → learn → practice → assess → improve.
- A preview of the learning tracks and practical workspace.
- Separate value for students and placement coordinators.
- An honest About section, useful FAQ and final CTA.

Add tasteful, lightweight motion: section reveals, hover/focus states, progress transitions and subtle gradient/texture accents. Avoid excessive glass effects, random floating decorations, dense cards and meaningless counters. Do not invent testimonials, company partnerships or placement statistics. Respect reduced-motion preferences. Ensure the homepage remains fast on ordinary student laptops and phones.

## 3. Navigation and dashboard structure

Use purposeful routes and a responsive shared layout. Student navigation should include Overview, My roadmap, Learn, Practice/Question bank, Materials, Mock interviews, Resume/Profile, Company preparation, Certificates and Study assistant. Avoid duplicate pages with the same function. Keep a collapsible sidebar, clear active states, useful breadcrumbs and accessible mobile navigation.

The overview should show meaningful next actions and actual progress, not a giant marketing section after login. Suggested cards: continue learning, resume gaps to review, recent practice accuracy, current 50-task batch, assessment results, certificates and company-specific preparation.

Admin navigation should focus on students, companies, learning/content management, materials and analytics. Remove the old Pipeline interface. Protect all coordinator mutations on the server.

## 4. Accurate resume extraction and automatic profile

On the first student login, open resume onboarding. Support PDF upload and preview; add DOCX only if implemented well. Extract all readable text, retaining page boundaries and the original extracted text for review. Parse:
- Name, email, phone, links and location where explicitly available.
- College, degree, department, graduation year/batch and academic scores, with correct score scale.
- Technical skills, programming languages and tools.
- Projects, roles/contributions, internships and work experience.
- Certifications, achievements, leadership and spoken languages.

Automatically populate and save supported profile fields so the student does not need to retype the resume. Preserve existing verified information unless the student accepts a replacement. Never invent missing CGPA, register number, backlogs, dates or experience. In particular, absence of backlog information does NOT mean zero backlogs. Distinguish detected candidates from verified facts. Ask for only essential missing or uncertain fields, with a focused review screen.

Provide a structured extraction preview, confidence/uncertainty notices where justified, unclassified content, and an editable correction flow. Handle scanned/image-only PDFs with actual OCR or a clear request for a readable document. Warn about unsupported layouts and parser errors. Never promise 100% extraction or silently discard content. Add tests with multi-column resumes, tables, wrapped headings and missing fields.

Separate resume completeness, skill evidence and placement-readiness metrics. Do not claim an invented ATS score or guarantee employability. If an AI provider is used, validate its structured response and treat resume content as untrusted data. Keep keys server-side and obtain clear consent before sending resume text to an external service.

## 5. Topic roadmaps and independent Learn area

Make the roadmap a set of separate, actionable tracks: DSA, OOPs, OS, Computer Networks, Cloud Computing, DBMS/SQL, Aptitude/Reasoning, and communication/HR as appropriate. Each track needs a clear purpose, priority explanation, prerequisites, topic sequence and Learn, Practice and Assess buttons.

Personalize priorities using actual extracted skills, demonstrated practice performance and the student's goals. Explain why a track is suggested. Do not infer mastery merely because a keyword exists in the resume. Update the roadmap as scores change. A readiness percentage must expose its formula and source data; it is a preparation indicator, not a hiring prediction.

Create a separate **Learn** area that lets any student study any topic regardless of their roadmap. Each topic should have substantial, well-structured learning material: concept explanation, worked example, code/query or system trace, complexity/trade-offs, common mistakes, exercises and next steps. Use sections and navigation rather than one enormous text block. Never mark learning complete merely because a page was opened, and do not restore the old “Mark as completed” button. Measure understanding through practice and assessment results.

## 6. Practical question bank: batches of 50

Redesign the question bank as a focused practice product:
- Track/category cards with icons, difficulty, progress and clear actions.
- Search and useful filters.
- A 1–50 navigator, current question state, attempted/passed indicators, problem panel and answer/editor panel.
- Previous/next controls, progress persistence, retry/review and clear explanations.
- A completed-batch summary and another new batch of 50 after the current 50 are attempted.

Preserve history across batches and sessions. Do not erase the student's earlier results. Make the definition of attempted, solved and completed explicit.

Prioritize executable coding tasks, SQL queries, output tracing, debugging, scheduling/network calculations, applied design questions and aptitude calculations. Use MCQs sparingly when they genuinely suit the concept.

Existing generation code is a starting point only. Audit it for repeated prompts, misleading novelty, trivial number substitutions, broken expected outputs, invalid bounds and poor difficulty progression. Expand the underlying problem patterns. Label parameterized variants honestly; do not claim fifty new algorithms if they are variants of ten. Ensure each batch has 50 usable items, including after admin edits/removals. Include both public examples and meaningful edge-case tests. Original practice must never be labeled as verified company PYQ.

## 7. Real coding and SQL environments

Let students select Python, JavaScript, Java, C or C++. Provide language-appropriate starter code, readable syntax highlighting, input/output, compile errors, runtime errors, timeouts and passed/failed test details. Save drafts separately by problem and language. Include a real SQL lab with a visible schema and seeded dataset; execute queries and compare returned results rather than doing text-string equality on SQL syntax.

Audit the included Pyodide and SQL.js browser runners. Wire and test them if viable. JavaScript and Python should run genuinely, not via simulated output. For compiled languages, configure a real sandboxed runner such as an appropriately hosted Judge0/Piston-compatible service. Verify current access and terms before selecting a provider. Do not run arbitrary user code directly through shell/exec on the Express host. Apply limits, isolate execution, restrict network access where supported, and control request volume.

If an external compiler is not configured, state that honestly. Preserve editor/download functionality, disable unavailable execution clearly, and document the setup. A language dropdown alone is not support for execution. Never expose compiler credentials in the browser.

## 8. Assessments and PDF certificates

After learning a track, students can take a practical assessment. Use code tests, executable SQL, traces and applied questions rather than only recall MCQs. Show clear instructions, number of questions, scoring and required completion. Do not issue a certificate before a genuine assessment is submitted and scored.

Persist attempts, scores, dates and topic coverage. Grade consistently and explain how partial credit is calculated. Congratulate students honestly on completing the assessment. Produce a polished downloadable PDF containing student name, track, achieved percentage, date, a stable certificate identifier and appropriate performance band. For low scores, clearly label the result as developing or provide a score report rather than falsely claiming mastery. Allow later downloads from Certificates.

Label credentials as PlacementPath practice/assessment records unless the college has explicitly authorized official issuance. Do not add fake signatures, accreditation or official seals. If certificates are intended to be verifiable, implement server-side issuance and a scoped verification endpoint; client-generated identifiers alone are not verification. Do not describe a client-visible self-practice assessment as a secure proctored exam.

## 9. Detailed downloadable materials

Provide useful multi-page PDF materials for DSA, OOPs, OS, CN, CC, DBMS/SQL, aptitude, communication and company preparation. Include concepts, worked code/query examples, mistakes, exercises and revision checklists. Use the seven supplied handbooks as a starting point, inspect their layout and expand weak content. Do not pad files with repeated generic paragraphs.

Use a polished searchable resource library with categories, resource type, company, source/year, preview and PDF download. PDFs must download as actual PDFs, not renamed text files. Convert authored notes to PDF when requested. Show file size/type and meaningful empty states.

Admins must add, update, replace and remove resources. Actual previous-year/company questions need provenance and publication/reuse permission where relevant. If verified papers are unavailable, label original questions as practice or “inspired by common interview patterns,” never invent a source or year. Do not scrape copyrighted learning sites indiscriminately.

## 10. Coordinator content management

Give coordinators practical add/edit/hide/remove controls for student-facing learning topics, lesson content, question sets, custom coding/query tasks, materials, company details, roadmap descriptions and homepage content. Allow section visibility/order/labels where useful. Handle changes without destroying student history; prefer archival/versioning when a resource already has attempts.

Validate every mutation on the server. Students must not be able to modify roles, global questions, scores belonging to others, content or compiler configuration. Confirm destructive actions and explain consequences. Ensure coordinator changes appear for students through the shared database, not only through the coordinator's browser storage.

Use Cognizant, Accenture, LTIMindtree, Infosys, Zentropy, Endava and Hexaware as requested preparation categories. Treat currently supplied salary/date/eligibility fields as sample data until verified by the placement cell. Keep at least 20 sample students in each of CSE, AIML, CSD, IT, AIDS, EEE and ECE (140 minimum). Use dummy seeded register numbers 61782323112001–61782323112140. Do not expose demo admin passwords in a real production environment.

## 11. AI assistant and free integrations

Build a useful study assistant for concepts, coding explanations, SQL reasoning, errors and learning plans. Prefer grounded answers from approved course materials when appropriate. Show sources where available, acknowledge uncertainty and avoid fabricated answers. Keep a clearly labeled local retrieval fallback when an AI provider is absent.

Prefer local/open-source functionality and APIs with a currently verified usable free tier. Do not add APIs merely to increase the count. Before adopting a provider, check its official documentation, current access requirements, quotas, terms and pricing. Never assume an endpoint is permanently free or available without registration. Add timeouts, cancellation, retry/backoff where appropriate, rate limits and useful fallback states. Maintain an integrations table documenting purpose, configuration, free-tier limits, data transmitted and failure behavior.

Use .env.example with empty secret placeholders. Never fabricate API keys, hard-code secrets, paste keys into frontend code, or silently introduce paid services. If a key or account is essential, complete everything else and list the precise remaining setup. Keep unnecessary personal data out of external requests.

## 12. Accessibility, responsiveness and reliability

Target WCAG 2.2 AA but claim conformance only after proper verification. Check both themes for contrast, keyboard navigation, visible/unobscured focus, labels, semantic headings, native form behavior, modal focus management, announcements and non-color status cues. Provide alternatives to voice input and charts. Check reduced motion, 200% text zoom, 320px reflow and mobile touch targets. Fix overflow and clipped controls. A passing automated scanner alone is not full accessibility compliance.

Add consistent loading, empty, success, validation and recoverable error states. Prevent duplicate submissions and stale state after account switching. Use stable routes and preserve unsaved editor work. Make download, upload, search, filtering and pagination real.

## 13. Verify and hand over

Run meaningful tests and manually verify:
1. Root URL → homepage → signup/login → first resume onboarding.
2. Resume parsing → review → automatically saved profile → separately actionable roadmaps.
3. Learn → practice → saved progress → batch of 50 → next batch without lost history.
4. Actual execution for each enabled language, SQL result correctness, failures and timeouts.
5. Assessment → persisted percentage → valid PDF certificate → later download.
6. PDF material preview/download and admin create/update/remove.
7. Coordinator content changes reflected in student mode; server rejects student mutations.
8. Theme persistence, mobile layout, keyboard-only paths and accessible error messages.
9. Refresh, logout/account switching, duplicate accounts/applications, broken network requests and unavailable API providers.

Use lint/type checks where configured, run the production build, and add focused tests for important behavior. Verify connected MongoDB/API flows when credentials are available; do not call a browser-storage demo an end-to-end backend test. Inspect generated PDF pages for clipped text and broken characters.

Finish with the working project files, exact startup commands, setup requirements, tested-versus-untested report, integrations table, known limitations and a short feature walkthrough. Be candid about remaining external blockers. The final product should make the student feel organized, guided and steadily more prepared for placements—not overwhelmed by a wall of content.
