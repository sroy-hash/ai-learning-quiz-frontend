# Meridian Learn

Use Node.js 24 and npm from this folder.

```sh
npm ci
npm run dev
```

Open http://localhost:3000 for the Trainer Portal. Select **Quiz Studio** in the sidebar to open the assessment tools. Select **Trainer Portal** to return. On mobile, use the menu button.

For live Gemini features, copy .env.example to .env and set GEMINI_API_KEY locally. Keep .env out of Git. Restart the server after editing it.

## Project structure

- index.html loads portal/src from untitled.zip, including the trainer dashboard, grading, quality report and profile.
- assessments.html loads src from trainer.zip, including materials, topics, quizzes, assignments and the tutor.
- Each section retains its original views, styles, navigation state and sample data. Similar screens are available in both sections. Changes in one data store do not sync to the other. Switching sections loads the destination's starting page and resets unsaved in-memory edits.
- design and portal/design contain the original design references.
- server.ts serves both sections and the Gemini endpoints. The project uses one package.json and one npm lockfile. The esbuild version matches Vite 8's peer dependency.

## Checks and production

```sh
npm run lint
npm run build
NODE_ENV=production npm start
```
