# Meridian Learn — AI Learning & Quiz Platform (Unified Frontend)

Unified React + TypeScript frontend integrating the independently developed Admin, Trainer, and Learner modules into one cohesive single-page application.

> **Important:** This is a **frontend-only demonstration app** using simulated authentication and browser-local mock data (`localStorage`). Client-side route guards are for UX demonstration only and do not provide backend security. No backend server or API key is required.

---

## Technology Stack

- **React 19** + **TypeScript 7**
- **Vite 8** (single SPA entry point: `index.html`)
- **React Router DOM v7** (centralized role-based routing)
- **Tailwind CSS v4** (`@tailwindcss/vite`) with the preserved Google Stitch `@theme` design tokens
- **Icons:** `lucide-react` + Google `Material Symbols Outlined`
- **Fonts:** `Instrument Sans`, `Red Hat Text`, `Source Code Pro`

---

## Prerequisites

- **Node.js** 20+ (22 or 24 LTS recommended)
- **npm** 10+

---

## Getting Started

```bash
# Install dependencies (generates package-lock.json on first run)
npm install

# Start the local dev server (http://localhost:5173)
npm run dev

# Type-check TypeScript without emitting files
npm run typecheck

# Build production bundle into dist/
npm run build

# Preview production build locally
npm run preview
```

---

## Demo Login Accounts

All demo accounts share password: `password123`

| Role | Name | Email | Default Dashboard |
| :--- | :--- | :--- | :--- |
| **Admin** | Sana Tiwari | `sana@meridian.io` | Admin Dashboard (`/`) |
| **Trainer** | Rohan Mehta | `rohan@nisum.com` | Trainer Dashboard (`/`) |
| **Learner** | Asha Kulkarni | `asha@nisum.com` | Learner Dashboard (`/`) |

Quick-sign-in buttons are also provided on `/login`.

---

## Available npm Scripts

| Script | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite development server on port `5173` |
| `npm run build` | Builds production SPA assets to `dist/` |
| `npm run preview` | Serves the `dist/` build locally |
| `npm run typecheck` | Runs `tsc --noEmit` |
| `npm run lint` | Runs `tsc --noEmit` |
| `npm run clean` | Removes `dist/` |

---

## Project Structure

```text
ai-learning-quiz-frontend/
├── index.html                  # Single SPA HTML entry point
├── package.json                # Unified frontend-only dependencies
├── tsconfig.json               # TypeScript configuration (@/* -> ./src/*)
├── vite.config.ts              # Vite + Tailwind v4 configuration
├── docs/design/                # Archived Google Stitch HTML design references
│   ├── admin/
│   ├── trainer/assessments/
│   ├── trainer/portal/
│   └── learner/
├── .github/workflows/ci.yml    # Preserved from origin/master (see note below)
├── Dockerfile                  # Preserved from origin/master (Next.js template)
├── docker-compose.yml          # Preserved from origin/master
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css               # Unified Tailwind v4 @theme tokens & base styles
    ├── styles/animations.css   # Preserved keyframe & hover utilities
    ├── components/
    │   ├── common/             # Icon, RichText, ToastHost, Footer
    │   └── navigation/         # Sidebar, Header, Breadcrumbs, CourseTabs,
    │                           # NotificationCenter, ProfileDropdown, MobileNavigation
    ├── layouts/                # AuthLayout, AppLayout, CourseLayout
    ├── pages/
    │   ├── auth/               # Landing (S-00), Login (S-02), Signup (S-01), AcceptInvitation (S-03)
    │   ├── admin/              # AdminDashboard (S-04), TeamInvitations (S-20),
    │   │                       # UsageCost (S-22), Analytics, OrgSettings, AdminQuizzesHub
    │   ├── trainer/            # TrainerDashboard (S-04), MaterialUpload (S-07), Topics (S-08),
    │   │                       # Learners (S-09), GenerateQuiz (S-10), QuizReviewEdit (S-11),
    │   │                       # QuizList (S-12), QuizResults (S-15), TrainerAssignments (S-17),
    │   │                       # GradeSubmissions (S-18), AIQualityReport (S-21), TrainerProfile
    │   ├── learner/            # LearnerDashboard (S-04), TakeQuiz (S-13), QuizResult (S-14),
    │   │                       # TutorChat (S-16), LearnerAssignments (S-17), Progress (S-19),
    │   │                       # LearnerQuizzes, LearnerSettings, HelpCenter
    │   ├── shared/             # CourseList (S-05), CourseDetail (S-06), RoleViews
    │   └── errors/             # NotFound, Unauthorized
    ├── routes/                 # AppRoutes, ProtectedRoute, RoleBasedRoute
    ├── context/                # AuthContext, AppDataContext, ToastContext
    ├── services/               # authService, mockAiService, storageService
    ├── constants/navigation.ts # Role-based sidebar & course tab configs
    ├── data/mock/              # Relational seeded mock datasets
    └── types/index.ts          # Consolidated TypeScript interfaces
```

---

## Routing Overview

- **Public:** `/welcome`, `/login`, `/signup`, `/invite/:token`
- **Shared Authenticated:** `/` (role-based dashboard), `/courses`, `/courses/:id`, `/courses/:id/assignments` (role-aware), `/quizzes` (role-aware), `/settings` (role-aware), `/help`
- **Admin:** `/settings/team` (`?tab=invitations`), `/settings/usage`, `/analytics`
- **Trainer:** `/courses/:id/material`, `/courses/:id/topics`, `/courses/:id/learners`, `/courses/:id/quizzes/new`, `/quizzes/:id/edit`, `/courses/:id/quizzes`, `/quizzes/:id/results`, `/assignments/:id/submissions`, `/courses/:id/evaluation`, `/profile`
- **Learner:** `/quizzes/:id/take`, `/attempts/:id`, `/courses/:id/tutor`, `/progress`
- **Error Handling:** `/unauthorized`, `*` (Not Found)

---

## Browser Storage & Mock Data Behaviour

- **Auth session:** `localStorage['meridian_auth_session_v1']`
- **Shared app data:** `localStorage['meridian_app_data_v1']`

Logging out clears **only** the auth session key so shared demo courses, quizzes, attempts, assignments, and submissions persist when switching roles inside the same browser. An Admin can reset all demo data via **Org Settings → Reset demo data**.

> Because data is stored in browser `localStorage`, changes do **not** synchronize across separate browsers or devices.

---

## End-to-End Workflows Supported

1. **Quiz Workflow:** Trainer generates a quiz → reviews & edits → publishes → logs out → Learner logs in → sees published quiz → takes & submits → views breakdown & updated weak topics → Trainer logs back in and sees the attempt in Quiz Results.
2. **Assignment Workflow:** Trainer creates/publishes assignment → Learner sees & submits → Trainer opens Grade Submissions → saves draft or publishes grade & feedback → Learner views published grade & feedback.
3. **AI Tutor & Quiz Studio:** Powered by `src/services/mockAiService.ts` with deterministic grounded citations and simulated streaming — zero external API calls or keys needed.

---

## Known Limitations & Infrastructure Notes

- **Legacy DevOps template files preserved from `origin/master`:** `Dockerfile`, `docker-compose.yml`, and commented jobs in `.github/workflows/ci.yml` still reference the original Next.js starter template. Update them to a Vite static build (`npm run build` → `dist/` served by Nginx or preview) when ready for container deployment.
- **No `package-lock.json` committed yet if generated locally:** Run `npm install` in your terminal to generate `package-lock.json`, then verify `npm ci`.
- **Future backend integration:** Replace methods inside `src/services/authService.ts`, `src/services/mockAiService.ts`, and `src/services/storageService.ts` with real REST/GraphQL API calls while keeping UI components unchanged.
