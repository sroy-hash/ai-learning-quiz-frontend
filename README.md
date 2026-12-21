# AI Learning & Quiz Platform — Frontend Repository

## Repository Purpose

This repository is an **infrastructure-ready DevOps starter codebase** for the **AI Learning & Quiz Platform** frontend.

> **Responsibility Split:**
> - **DevOps:** Provides repository layout, Docker/Compose templates, environment templates, CI workflow foundation, and branching/onboarding guidelines.
> - **Frontend Developers:** Responsible for implementing all application code—Next.js App Router pages, UI components, hooks, API client services, TypeScript types, and stylesheets (without Tailwind CSS).

## Planned Technology Stack (Developer Implementation)

- **Framework:** Next.js (App Router)
- **UI Library:** React
- **Language:** TypeScript
- **Styling:** CSS / CSS Modules (do **not** introduce Tailwind CSS)
- **Containers:** Docker & Docker Compose
- **CI:** GitHub Actions

## Repository Structure

```text
ai-learning-quiz-frontend/
├── .github/workflows/ci.yml   # CI foundation (hygiene active; app checks pending developer code)
├── src/
│   ├── app/                   # Next.js App Router routes/layouts (to be implemented)
│   ├── components/            # Reusable UI components (to be implemented)
│   ├── hooks/                 # Custom React hooks (to be implemented)
│   ├── services/              # Backend API integration services (to be implemented)
│   ├── lib/                   # Shared utilities & API client setup (to be implemented)
│   ├── types/                 # TypeScript types & interfaces (to be implemented)
│   └── styles/                # Global/component stylesheets (to be implemented; no Tailwind CSS)
├── public/                    # Static public assets
├── Dockerfile                 # Multi-stage template (pending developer integration)
├── docker-compose.yml         # Container template (pending developer integration)
├── .env.example               # Base environment variable template
├── .env.dev.example           # DEV template (placeholders only)
├── .env.staging.example       # STAGING template (placeholders only)
├── .env.prod.example          # PROD/DEMO template (placeholders only)
├── .gitignore
├── .dockerignore
└── README.md
```

## Required Tools & Prerequisites

- **Git** (2.30+)
- **SSH access** configured for GitHub (`git@github.com`)
- **Node.js 20 LTS** & **npm**
- **Docker** & **Docker Compose** (v2)

## Environment Variable Configuration

Environment templates contain **safe placeholders only**—never commit `.env` files or secrets.

1. Copy the base template for local development:
   ```bash
   cp .env.example .env.local
   ```
2. Update `NEXT_PUBLIC_API_BASE_URL` and related variables to point to your local backend.
3. Environment-specific templates are also available: `.env.dev.example`, `.env.staging.example`, and `.env.prod.example`.

## Docker Usage

`Dockerfile` and `docker-compose.yml` are **templates pending developer integration**. Once developers add `package.json`, `next.config.*` (with `output: "standalone"`), and application source files:

1. Uncomment the dependency, build, and runtime steps in `Dockerfile` and `docker-compose.yml`.
2. Uncomment the build/lint/Docker jobs in `.github/workflows/ci.yml`.
3. Build and run with Docker Compose:
   ```bash
   docker compose up --build -d
   ```

## Branching Strategy

- **`main`** — Stable integration branch. No direct feature commits.
- **`frontend/feature-name`** — New frontend features (e.g., `frontend/quiz-player`).
- **`frontend/bugfix-name`** — Frontend bug fixes (e.g., `frontend/fix-auth-redirect`).

*(Backend branches follow `backend/feature-name` and `backend/bugfix-name` in the backend repository.)*

## Git Workflow & Developer Onboarding

### 1. Clone the Repository (SSH)

```bash
git clone git@github.com:sroy-hash/ai-learning-quiz-frontend.git
cd ai-learning-quiz-frontend
```

### 2. Create a Feature or Bugfix Branch

```bash
git checkout main
git pull origin main
git checkout -b frontend/your-feature-name
```

### 3. Commit Conventions

Use clear, descriptive commit messages (Conventional Commits recommended):

```bash
git status
git add <files>
git commit -m "feat(frontend): initialize Next.js App Router scaffold"
```

Common prefixes: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `ci`.

### 4. Push Your Branch

```bash
git push -u origin frontend/your-feature-name
```

### 5. Pull Request & Merge Workflow

1. Open a Pull Request on GitHub targeting `main` (e.g., `gh pr create --base main`).
2. Describe the changes, UI/API impact, and any new environment variables added to `.env.example`.
3. Ensure all GitHub Actions CI checks pass.
4. Request peer review and merge via Pull Request (squash or merge commit per team agreement).
5. Delete the merged feature branch after merge.
