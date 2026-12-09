# AI Learning & Quiz Platform — Frontend

## Project Overview

Frontend web application foundation for the AI Learning & Quiz Platform, built with Next.js App Router, React, and TypeScript (using plain CSS without Tailwind CSS), along with an API client layer and multi-stage non-root Docker setup.

## Technology Stack

- **Framework:** Next.js 14 (App Router)
- **UI Library:** React 18
- **Language:** TypeScript (strict mode)
- **Styling:** Global CSS (`src/styles/globals.css`)
- **Linting:** ESLint (`eslint-config-next`)
- **Containers:** Docker (multi-stage non-root image listening on `0.0.0.0:3000`)
- **CI:** GitHub Actions (ESLint, TypeScript check, Next.js build, Docker build)

## Installation

```bash
npm install
```

## Environment Setup

Configuration templates are provided for each environment (safe placeholders only—never commit `.env` files):

- `.env.example` — Base local template
- `.env.dev.example` — `DEV` environment template
- `.env.staging.example` — `STAGING` environment template
- `.env.prod.example` — `PROD/DEMO` environment template

Copy `.env.example` to `.env.local` (or `.env`) for local development:

```bash
cp .env.example .env.local
```

## Docker Commands

Build and run the production container (listens on `0.0.0.0:3000`):

```bash
docker build -t ai-learning-quiz-frontend:latest .
docker run --rm -p 3000:3000 --env-file .env.local ai-learning-quiz-frontend:latest
```

## Application Startup

Start the development server (listens on `0.0.0.0:3000`):

```bash
npm run dev
```

Or run the production build locally:

```bash
npm run build
npm run start
```

Available scripts:

- `npm run lint` — Run ESLint
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
- `npm run build` — Build production Next.js bundle

## Git Workflow & Collaboration

### Clone Repository (SSH)

```bash
git clone git@github.com:sroy-hash/ai-learning-quiz-frontend.git
cd ai-learning-quiz-frontend
```

### Branch Conventions

- `main` — Default protected branch
- `frontend/feature-name` — New frontend features
- `frontend/bugfix-name` — Frontend bug fixes

Create a new feature or bugfix branch from `main`:

```bash
git checkout main
git pull origin main
git checkout -b frontend/feature-name
```

### Commit and Push

```bash
git status
git add <files>
git commit -m "feat(frontend): describe your change"
git push -u origin frontend/feature-name
```

### Pull Request Instructions

1. Push your `frontend/*` branch to GitHub.
2. Open a Pull Request targeting `main` on GitHub (or via `gh pr create --base main`).
3. Ensure the **Frontend CI** workflow passes (ESLint, TypeScript checks, Next.js build, Docker build).
4. Request review and merge via PR—do not commit or push directly to `main`.

### Recommended Branch Protection (`main`)

Configure on GitHub (`Settings -> Branches -> Branch protection rules`):

- Require a pull request before merging (at least 1 approval).
- Require status checks to pass before merging (`Lint, Type Check, and Next.js Build`, `Build Docker Image`).
- Require branches to be up to date before merging.
- Disallow force pushes and branch deletions.
