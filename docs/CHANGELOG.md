# NABDA AI — Change Log

## Unreleased — Reviewer notes from Dec 18, round 2 (2026-12-18)

Requested by the Project Lead (Fatma), same branch `fix/reviewer-notes-dec18`. Studio only (`public/studio/index.html`). Not merged or deployed.

- **Nothing leaves before approval:** video export and slide PNG downloads are blocked until that format is approved. «جدولة النشر» refuses when nothing is approved; with some approved it schedules only those and shows the rest in the calendar as «مسودة · معلّقة حتى الاعتماد».
- **Checker re-runs after every edit:** «تحديث المعاينة», «لهجة أخف/بالفصحى» and any typed change trigger a re-check of that format; «اعتماد» waits for the re-check of changed text and shows its warnings on the approval screen (second press to override, logged).
- **Checker on three levels:** added, changed (including tense, e.g. «انطلق» for something that has not started) and omitted facts. Fact extraction now keeps price, dates, times, deadlines, place, ordering and conditions/exceptions and marks them 🔒 key. New optional field «معلومات لازم تظهر في كل صيغة». Without the model, a local check flags missing key numbers, missing must-keep lines, numbers not in the source and claims such as «مجاني» or «كل المملكة» that are not in the source. CTAs, creative wording and quiz wrong options are not counted as additions; a "not in the source" note whose quoted phrase is in the source is dropped (e.g. «الوحدة الأولى»).
- **Rewrite buttons:** an explicit fusha request now overrides the dialect rule; if the model refuses or returns an empty/very short text, the previous version stays and a separate alert is shown (the refusal never replaces the content).
- **No leaked system text:** the "this is a demo" sentence is added only when the source itself says it is a demo («اختبار تجريبي» in a lesson no longer triggers it); labels such as «عنوان جذاب:» / «وصف:» are stripped; YouTube Shorts spec no longer asks for labels.
- **Dialect:** Hijazi hidden for now (lighter everyday dialect remains the default).
- **Designs:** the Nabda logo and «نبضة · حملة» are removed from client slides and reels; an optional client name is shown instead. Slide text now shrinks/moves up to stay clear of «اسحب». The reel note says up front that export has no audio.
- **Small fixes:** stale «نجحت كل الصيغ» cleared when a new campaign starts; minimum source length stated; dashboard credit labelled as demo data; English visitors see a one-line note that the studio is Arabic for now.
- **Verification (local):** `typecheck` PASS · `lint` PASS · `build` PASS · `test:contracts` 23/23 PASS · Node sandbox tests of the new studio logic (38 checks) all pass. **Not yet tested against the live model.**

## Unreleased — Reviewer notes from Dec 18 (2026-12-18)

Requested by the Project Lead (Fatma), branch `fix/reviewer-notes-dec18`. Pushed to the branch (Vercel preview built); not merged or deployed.
- **Dialect by default (`public/studio/index.html`):** every generation prompt now carries concrete guidance for the chosen dialect (Saudi white, Najdi, Hijazi) with everyday words and MSA patterns to avoid, at the lighter everyday level by default. LinkedIn stays MSA; numbers, names and terms stay verbatim. The checker now flags "فصحى بدل اللهجة".
- **Checker warning before approval:** checker notes, out-of-source numbers and quiz structure issues are kept per format and shown in a warning box above «اعتماد». Approving a warned format needs a second press («اعتمد رغم التنبيه»), and the log records "رغم تنبيه المدقّق". If the checker fails, the box says so.
- **Quiz:** the prompt asks for four distinct options with exactly one correct answer; duplicate options are merged on display and flagged; the numbers check and the checker only judge the question and the correct answer, not the deliberately wrong options.
- **Comparison tab hidden:** `SHOW_CMP=false` hides «نبضة مقابل أداة عامة» and skips its extra model call (code kept).
- **Landing (`VisionSection.tsx`, `content.ts`, `translations.ts`):** posts, carousel, reel script, voice script and quiz are listed as available in the live studio; the vision list now holds only features that are not live (finished video, direct publishing, source-change alerts, organisation voice, news brief). FAQ answer on current features updated (AR/EN).
- **Verification (local):** `typecheck` PASS · `lint` PASS · `build` PASS · `test:contracts` 23/23 PASS · studio logic exercised in a Node sandbox (quiz duplicate/two-correct flagged, wrong-option numbers not flagged, warned format needs two presses, clean format one press, comparison tab gone). **Not yet tested against the live model**: dialect quality must be checked on the deployed preview.

## Unreleased — Claude fallback + visible trial usage meter (2026-11-27)

Requested by the Project Lead (Fatma), branch `feat/claude-fallback-usage-meter`. Not committed or pushed yet (waiting for approval).

- **Claude fallback (`src/lib/server/ai-provider.ts`):** when the whole Gemini chain fails (timeout, 429, 5xx) and `ANTHROPIC_API_KEY` is set, the request is retried once on Claude (`claude-sonnet-5-5` / `claude-haiku-5-5` for quick tier). Capped by `CLAUDE_FALLBACK_DAILY_MAX` (default 16 calls/day per instance; `0` disables). Response header `x-nabda-provider` says which provider answered. Without `ANTHROPIC_API_KEY` nothing changes. The real spend cap must be set in the Anthropic Console.
- **Visible usage limit:** `/api/generate` now returns `x-nabda-remaining` / `x-nabda-limit`; new read-only `GET /api/usage`. The studio shows "متبقي لك اليوم: N حملات تقريبًا" (campaign ≈ 8 calls) and stops retrying when the daily limit is hit, with a clear Arabic message. `/api/health` reports `fallback`.
- **Verification (local):** `typecheck` PASS · `lint` PASS · `build` PASS · `test:contracts` 23/23 PASS · smoke test with `DAILY_LIMIT_PER_IP=3`: headers count down 2→1→0 then 429 + `x-nabda-limit-reached`; `/api/usage` matches. **Claude fallback not tested against the real Anthropic API** (no key in this session).
- **Known limit:** the counters are in-memory per serverless instance (best effort), not a hard global cap.

## Unreleased — Live Studio + Server AI Routes (Gemini first, Claude fallback) (2026-11-18)

Requested by the Project Lead (Fatma) on branch `feat/live-studio-gemini`. Frozen contracts, fixtures, tests and brand assets untouched.

- **Live studio (`public/studio/index.html`, served at `/studio` via a rewrite in `next.config.ts`):** the prototype studio with live generation — source facts linked to their sentences, a 5-agent swarm + checker, five formats (reel 9:16, carousel images, posts per platform, quiz, voice script), scheduled-campaign calendar, approval log (who approved and when), AI disclosure and privacy line. With no server key it falls back to an explicitly labelled demo mode on the aptitude sample only.
- **Server routes (`src/app/api/{generate,health,tts}/route.ts`, `src/lib/server/ai-provider.ts`):** keys are server-only env vars. `GEMINI_API_KEY` → Gemini (`gemini-3.8-flash` by default; `gemini-2.5-flash` is closed to new API users); otherwise `ANTHROPIC_API_KEY` → Claude. `/api/tts` uses Gemini TTS (`GEMINI_TTS_MODEL`, default `gemini-3.8-flash-lite-tts`) and returns WAV; the studio falls back to the browser voice if it fails. Per-IP daily limit `DAILY_LIMIT_PER_IP` (default 80). No source text is stored.
- **Demo entry (`/login`):** primary button → `/studio` (live generation); secondary → `/app` (offline workspace). Landing "not active" list no longer claims live AI generation is missing.
- **Verification (local):** `typecheck` PASS · `lint` PASS · `build` PASS (routes: `/api/generate`, `/api/health`, `/api/tts` dynamic) · `test:contracts` 23/23 PASS · smoke test against a local mock of the Gemini API: `/api/health` → `{ok:true,provider:"gemini",tts:true}`, `/api/generate` streams text, `/api/tts` returns `audio/wav`, `/login` → `/studio` shows "متصل". **Not yet tested against the real Gemini API** (needs the real key on Vercel). Saudi dialect quality of Gemini TTS not yet verified by a Saudi reviewer.
- **Team page LinkedIn (`src/components/landing/TeamPage.tsx`, `src/styles/landing.css`):** each card on `/team` links to the member's LinkedIn (new tab).
- **Known deviation from `AGENTS.md`:** the studio is a self-contained HTML page (not React components) and adds Gemini — both explicitly approved by the Project Lead for the 19 Nov prototype deadline. Porting the studio into React components is a follow-up.

## Unreleased — Light/Dark Mode & Bilingual Arabic/English (RTL/LTR) Support (2026-11-18)

- **Preferences & i18n Layer (`src/lib/i18n/translations.ts`, `src/components/PreferencesProvider.tsx`, `src/components/PreferencesControls.tsx`, `src/app/layout.tsx`):**
  - Added React 19 `useSyncExternalStore`-backed `PreferencesProvider` persisting `nabda-theme` (`dark` default | `light`) and `nabda-lang` (`ar` RTL default | `en` LTR) in `localStorage`, plus a pre-hydration inline script in `layout.tsx` to prevent theme/direction flash.
  - Added reusable accessible `PreferencesControls` switcher (`AR / EN` + `Light / Dark`) placed in `SiteNav` (desktop & mobile), `/login` demo entry card, and `/app` workspace header.
- **Bilingual Coverage (`src/components/landing/**`, `src/app/login/page.tsx`, `src/components/NabdaWorkspace.tsx`, `src/features/{content,script,video,review}/*.tsx`):**
  - Added complete Arabic/English translations and directional icon/layout switching across the landing page, demo entry page, and all 5 workspace views while preserving frozen contracts (`domain.ts`, `service.ts`, `client.ts`), fixtures, and all static/contract tests untouched.
- **Light Mode & LTR Styling (`src/app/globals.css`, `src/styles/landing.css`):**
  - Added cohesive NABDA Cream + Deep Emerald + Gold `[data-theme="light"]` token overrides and LTR directional rules (`.app-shell[dir="ltr"]`, mobile drawer slide direction, flow arrows, step progress fill), while keeping the 9:16 storyboard video frame high-contrast dark-cinema.
- **Verification (local working tree, uncommitted):** `npm run typecheck` PASS (`0 errors`), `npm run lint` PASS (`0 errors, 0 warnings`), `npm run build` PASS (Next.js `16.4.6` Turbopack), `npm run test:contracts` `22/23` PASS (`1` pre-existing Windows Git CRLF hash mismatch on untouched `docs/references/leader-prototype.html`).

## v0.1.7 — Phase P02A.2 / P02B.0: Contract PR Merge, `main` Sync & `feat/frontend-core` UX Handoff (2026-11-18)

- **P02A PR #1 Merged to `main`:** Created and merged PR #1 (`https://github.com/NouraElsaman/nabda-ai-mvp/pull/1`, `feat/api-contract-alignment` `e1184d2` → `main`) via regular merge commit `bc932b73630b1599e29a68f99cda9467d2c7032a` after verifying all `15` changed files, `typecheck`, `lint`, `build`, `17/17` contract tests, and protected asset SHA-256 hashes.
- **Canonical `main` Synced & Re-Verified:** Fast-forwarded local `main` to `origin/main` (`bc932b73630b1599e29a68f99cda9467d2c7032a`) and re-ran `npm run typecheck`, `npm run lint`, `npm run build`, and `npm run test:contracts` (`17/17` PASS).
- **Frontend UX Branch & Controlled Collaboration Policy (`feat/frontend-core`):**
  - Created `feat/frontend-core` directly from merged `main` (`bc932b7`).
  - Documented the three-mode Lovable collaboration policy in `AGENTS.md`, `README.md`, `docs/BACKEND_HANDOFF.md`, `docs/PROJECT_HANDOFF.md`, and `docs/QA_REPORT.md` along with the empirical GitHub branch protection check (`protected: false`; `HTTP 403` on private free-plan protection/rulesets API).
  - Created `docs/FRONTEND_UX_HANDOFF.md` defining allowed frontend files, protected contract/backend/brand files, Saudi White Arabic + RTL rules, `UX-01`–`UX-04` priorities, GitHub write capability test prerequisites, PR review workflow, and Vercel frontend-only preview requirements.

## v0.1.7 — Phase P02A: Shared API Contract Freeze & Pre-Backend Integration Readiness (2026-11-18)

- **Branch & Backup:** Created local branch `feat/api-contract-alignment` from verified `main` (`3ce96a2`) with pre-P02A external backup stored locally outside repository.
- **Frozen Domain Contracts (`src/lib/contracts/domain.ts`, `src/lib/utils/client.ts`):** Added `ScriptOrigin` (including `"instructional_template"`), `SaudiVoiceId`, `VideoTemplateId`, `ApiErrorCode`, `ApiErrorPayload`, `ReviseScriptInput`, `ApproveScriptInput`, `ScriptVersion.contentHash` (`sha256:<hex>` via synchronous RFC 6234 `canonicalizeScriptSections` / `computeScriptContentHash`), and `ScriptVersion.containsInstructionalPlaceholders`.
- **Service & UI Contract Alignment (`src/lib/api/service.ts`, `src/features/script/ScriptStudio.tsx`, `src/components/NabdaWorkspace.tsx`, `src/lib/fixtures/aptitude.ts`, `src/features/review/FinalReview.tsx`, `src/app/globals.css`):**
  - Updated `NabdaService.requestVideoRender(input: VideoStartInput): Promise<VideoJob>` with mandatory `expectedScriptHash` and explicit project/voice/template/approval/hash guards while continuing to fail closed via `IntegrationNotConfiguredError`.
  - Enforced `baseVersionId` optimistic concurrency (`VERSION_CONFLICT`) in `reviseScript` and persisted-version `expectedContentHash` digest validation (`CONTENT_HASH_MISMATCH`) in `approveScript` via `NabdaContractError`, plus persisted hash binding in `ScriptStudio`.
  - Distinguished `"instructional_template"` drafts (`containsInstructionalPlaceholders: true`), verified legacy `localStorage` backfill compatibility, and connected `STARTER_STYLE_RULES` as sample-only quick-fill chips in `FinalReview` (no auto-seeding or AI learning claims).
- **Regression Suite & Documentation (`tests/p0-stabilization.test.mjs`, `docs/**`):** Expanded tests to `17/17` PASS (including independent 8-category Node `crypto` SHA-256 oracle & legacy `localStorage` hydration tests) and synchronized `API_CONTRACT.md` (`ALL ROUTES DRAFT` preserved), `BACKEND_HANDOFF.md`, `ARCHITECTURE.md`, `PROJECT_HANDOFF.md`, `QA_REPORT.md`, and `CHANGELOG.md`.

## v0.1.6 — Phase 0.8 P01D.4 Completed / P01D.5 Documentation Sync (2026-11-18)

- **Pre-Commit Hygiene (`README.md`):** Removed line 3 trailing whitespace and verified `git diff --cached --check` passed (`EXIT:0`) across all `39` audited files.
- **First Baseline Commit & Push (`main`):** Created `f1f6706ede970c3b5bf6f77c01839228292c0fd4` (`chore: establish clean NABDA frontend baseline v0.1.6`) using repository-local GitHub noreply author configuration (global settings untouched), added `origin` (`https://github.com/NouraElsaman/nabda-ai-mvp.git`), confirmed unauthenticated GitHub REST API returned HTTP `404` (non-public), pushed `main` without `--force`, and verified matching remote `refs/heads/main` SHA (`f1f6706ede970c3b5bf6f77c01839228292c0fd4`).
- **P01D.5 Final Documentation Sync:** Updated milestone headings (`P01D.4 completed / P01D.5 documentation sync`), preserved manual visual QA / `NOT TESTED` / `NOT MEASURED` / `5` `DRAFT` contract notes, and documented next-phase readiness for **P02A** (`feat/api-contract-alignment` -> `feat/frontend-core` / `feat/backend-integrations`) in `docs/PROJECT_HANDOFF.md`, `docs/QA_REPORT.md`, and `docs/CHANGELOG.md`.

## v0.1.6 — Phase 0.8 P01D.2: Pre-Commit Repository Sanitization & Privacy Gate (2026-11-18)

- **Role-Based Sanitization (`AGENTS.md`, `README.md`, `src/lib/api/service.ts`, `docs/**`):** Replaced personal member names and local Windows/backup paths with standardized role identifiers (`Project Lead`, `Frontend Lead`, `Backend Lead`, `Content Reviewer`, `Shared Contract Owner`) while preserving technical contracts, ownership boundaries, and verified test results.
- **Ignore & Asset Privacy Hardening (`.gitignore`):** Added `backups/`, `screenshots/`, `renders/`, `media/`, browser-profile directories, media binaries, and `docs/references/NABDA_Week3_Project_Reference.pdf` (retained untouched locally outside Git tracking because it lists team member names on cover slides). Explicitly preserved `!.env.example` and verified **39** clean untracked candidate files on branch `main` (`0` commits, `0` staged, `0` remotes) ready for staging upon approval.

## v0.1.6 — Phase 0.8 P01D.1: Mobile Visual Sign-off, Security Audit & Backend Handoff Readiness (2026-11-18)

- **Checkpoint:** Milestone backup stored locally outside the repository directory.
- **Manual Visual Mobile Review Recorded (`v0.1.6`):** Documented Frontend Lead screenshot-supported visual approval of responsive layout, NABDA logo, 2×2 homepage workflow, single-line character counter, card proportions, Saudi UI localization, 9:16 storyboard, disabled export state, and instructional-template validation alert (`BROWSER AUTOMATION: NOT TESTED`, `Web Vitals: NOT MEASURED`).
- **Pre-Git Ignore Hygiene (`.gitignore`, `README.md`):** Added auto-generated `next-env.d.ts` to `.gitignore`, verified `0` secrets, and updated `README.md` to reflect the regenerated `package-lock.json` (`npm ci`) and three-branch workflow.
- **Backend Integration Handoff (`docs/BACKEND_HANDOFF.md`, `docs/PROJECT_HANDOFF.md`, `docs/QA_REPORT.md`):** Documented Backend Lead file ownership (`feat/backend-integrations`), REST/Supabase/TTS/Remotion boundaries, Shared Contract Owner `feat/api-contract-alignment` (**P02A**) sequence, Lovable isolation rule, and all 5 unresolved `DRAFT` contract inconsistencies.

## v0.1.6 — Phase 0.8 P01D.0: Final Mobile UX Defect Resolution & Pre-GitHub Acceptance Gate (2026-11-18)

- **Checkpoint:** Pre-P01D.0 backup stored locally outside the repository directory.
- **Mobile Homepage Stepper & Density (`src/components/NabdaWorkspace.tsx`, `src/app/globals.css`):**
  - Converted `.pipe` into a symmetrical 2×2 `.pipe-step` grid (`01 المصدر`, `02 استخراج الحقائق`, `03 السكريبت السعودي`, `04 الاعتماد البشري`) with no floating arrows or extra `فيديو 9:16` badge.
  - Preserved 2×2 `.metrics-grid` down to `320px`/`375px` mobile widths, tightened `.vh-actions` into a 2-column mobile grid, reduced mobile `.source-textarea` min-height to `165px`, and constrained mobile `.video-scene` (`232px`/`224px` max-width).
- **Character Counter & Disabled CTA Affordances (`src/features/content/ContentInput.tsx`, `src/features/video/VideoStudio.tsx`, `src/app/globals.css`):**
  - Added `.char-counter` (`white-space: nowrap; flex-shrink: 0; unicode-bidi: isolate; font-variant-numeric: tabular-nums`) so `0 / 3000` stays on one line across mobile widths.
  - Styled disabled buttons with a muted slate surface and dashed border (removing active green styling), and explicitly disabled `VideoStudio`'s unconnected render CTA.
- **Arabic-First Copy & Instructional Template Integrity (`src/lib/utils/client.ts`, `src/features/script/ScriptStudio.tsx`, `src/features/video/VideoStudio.tsx`, `src/features/review/FinalReview.tsx`, `NabdaWorkspace.tsx`, `ContentInput.tsx`):**
  - Replaced remaining visible English UI badges/statuses (`LOCAL PROTOTYPE`, `MVP Path`, `localStorage`, `SCRIPT STUDIO`, `Hook`, `Body`, `CTA`, `Safe Zone`, `Renderer`, `Not connected`, `Pending`, `Local Only`, `Waiting for AI`, `Fixture`, `EDITORIAL MEMORY`, `API Contract · DRAFT`, `Source Grounding`, `Backend`) with natural Saudi White Arabic.
  - Added `isInstructionalTemplateText` in `src/lib/utils/client.ts` to reject unmodified instructional Hook/CTA prompts in `validateScriptSections` (`reviseScript`/`approveScript`), add `aria-invalid` + `placeholder` guidance in `ScriptStudio`, and prevent placeholder leakage into `VideoStudio` storyboard previews.
- **Regression Tests & Documentation:**
  - Updated `tests/p0-stabilization.test.mjs` (`13/13` PASS) and updated `docs/PROJECT_HANDOFF.md`, `docs/QA_REPORT.md`, and `docs/CHANGELOG.md` for `v0.1.6`.

## v0.1.5 — Phase 0.8 P01C.2: Final Card Proportions, Grid Alignment & RTL/Mobile Stabilization (2026-11-18)

- **Checkpoint:** Pre-P01C.2 backup stored locally outside the repository directory.
- **Homepage Workflow & Card Alignment (`src/components/NabdaWorkspace.tsx`, `src/app/globals.css`):**
  - Removed the extra wrapping `فيديو 9:16` badge from the homepage `كيف تعمل نبضة` `.pipe` strip so it displays a single clean 4-step RTL flow (`المصدر ← استخراج الحقائق ← السكريبت السعودي ← الاعتماد البشري`), leaving `VideoStudio` and video contracts intact.
  - Aligned `.home-bottom` (`آخر المشاريع` and `كيف تعمل نبضة`) with `align-items: stretch`, flex-column internal structure, `.project-list` (up to 3 recent projects), and a matching `.projects-footer` mirroring `.process-footer`.
- **Cross-Screen Paired-Card Alignment (`src/app/globals.css`):**
  - Aligned `.form-layout` (`ContentInput`), `.video-preview-body` (`VideoStudio`), and `.review-grid` (`FinalReview`) via `align-items: stretch` and flexible body regions (`.source-textarea { flex: 1; min-height: 230px }`, `.storyboard-row { flex: 1 }`, `.caption-preview { flex: 1 }`) without brittle fixed heights.
- **Regression Tests & Verification:**
  - Updated `tests/p0-stabilization.test.mjs` to assert the 4-step `.pipe` (absence of `<span>فيديو 9:16</span>`) and `align-items: stretch` across paired card rows (`13/13` PASS).
  - Updated `docs/PROJECT_HANDOFF.md`, `docs/QA_REPORT.md`, and `docs/CHANGELOG.md` for `v0.1.5`.

## v0.1.4 — Phase 0.8 P01C.1: Reference-Grounded Layout Architecture & Component Proportion Refinement (2026-11-18)

- **Checkpoint:** Pre-P01C.1 backup stored locally outside the repository directory.
- Replaced oversized homepage hero with Leader-grounded `.vh` intro, 4-column truthful local KPI row, bordered `.project-row` cards (`<bdi>` + `title` truncation + tags), and `كيف تعمل نبضة`; unified `--sidebar-w: 240px` and `--content-max: 1180px`; aligned `ContentInput` (50/50), `ScriptStudio` (`minmax(0, 1fr) 360px`), `VideoStudio` (side-by-side 9:16 + 4 scenes), and `FinalReview` (`.memory-grid`); cleared bottom-left `N` indicator overlap on `.main-footer`.

## v0.1.3 — Phase 0.8 P01C: Layout Stabilization, Responsive Matrix, RTL & Performance Gate (2026-11-18)

- **Checkpoint:** Pre-P01C backup stored locally outside the repository directory.
- Fixed sidebar footer clipping (`height: 100dvh; max-height: 100dvh; overflow-y: auto; flex-shrink: 0`), added mobile drawer and modal body scroll locking + focus restoration, and converted physical CSS properties to logical RTL equivalents.

## v0.1.2 — Phase 0.8 P01B: Brand Fidelity, Visual/UX Refinement & Saudi Localization (2026-11-17)

- **Checkpoint:** Pre-P01B backup stored locally outside the repository directory.
- Preserved `public/brand/nabda-logo.png` (`8,898` B) and derived `public/brand/nabda-logo-dark.png` (`428×109` RGBA, `2,178` B); fixed `9:16 · 720×1280` BiDi reversal; localized UI and service copy to gender-neutral Saudi White Arabic.

## v0.1.1 — Phase 0.8 P01A: Starter Stabilization & P0 Fixes (2026-11-17)

- Regenerated `package-lock.json` via `npm install` + `npm ci`; resolved ESLint `react-hooks/set-state-in-effect` error (`0` errors, `0` warnings); enforced field-specific and Hook/Body/CTA validation at UI and service boundaries.

## v0.1.0 — Phase 0.8: Frontend starter (2026-11-17)

- Created Next.js App Router + TypeScript + Tailwind starter scaffold with untouched `docs/references/leader-prototype.html` and `public/brand/nabda-logo.png`.

## 2026-11-18 — audit fixes (studio)
- Approval is tied to the text: any edit, tab switch, redo or calendar save that changes it voids the approval (kept in the log as voided); empty outputs can't be approved.
- AI "week" value is sanitised and escaped before rendering (no raw HTML from model output).
- `/api/health?probe=` now needs `HEALTH_PROBE_TOKEN`; upstream error details go to server logs, not the client.
- Removed leftover @qudurat_academy / "القدرات · اللفظي" from slide and reel templates; X card only appears when an X post exists.
- Disclosure badge reflects real state (draft until approved); privacy line and FAQ updated to the actual behaviour.
- Still open: shared rate limit (use Vercel Firewall rate limiting), partial-success state per format, mobile swarm/calendar layout, shorter intro.

## 2026-11-18 (2) — audit round 2
- Approval log shows voided approvals distinctly ("اعتماد ملغى بسبب تعديل المحتوى"); approval is voided on every keystroke (input event), not only on save.
- Redo is bound to the tab it started on (no cross-tab overwrite); finishing on another tab only toasts.
- Per-format partial success ("نجحت 4 من 5"), retry only the failed formats, failed formats can't be approved, calendar says plan is proposed and only week 1 is generated.
- Posts only for selected platforms (no silent X fallback); calendar label follows selection.
- All "try Nabda" CTAs → /studio; /login keeps the local tour as a clearly named secondary option.
- /api/health?probe=1 now needs `Authorization: Bearer <HEALTH_PROBE_TOKEN>` and is capped at 5/hour per instance.
- Mobile: swarm one column ≤980px, calendar as a list ≤700px, 44px touch targets, prefers-reduced-motion honoured in the studio, landing hero shortened (150vh / 130vh).

## 2026-11-18 (3) — retry fix
- Retrying a failed format (single or "retry all") no longer lets the stale empty editor overwrite the new result: programmatic loads are tracked (`setEd`/`saveEd` with a base value) so only real user edits are saved when switching tabs or opening the calendar.
