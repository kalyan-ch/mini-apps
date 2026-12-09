# Mini Apps

A collection of small apps built with Next.js and Tailwind CSS.

| App | Route |
| --- | --- |
| 🎁 Secret Santa | `/apps/secret-santa` |

## Develop

```bash
npm install
npm run dev   # http://localhost:3000
```

## Test

```bash
npm test             # run once
npm run test:watch   # rerun on save
```

Tests use Vitest and React Testing Library and sit next to the code they cover (`*.test.ts(x)`).

## Add an app

1. Register it in `src/apps/registry.ts`, which adds its card to the home page.
2. Put its code in `src/apps/<slug>/`.
3. Add a route at `src/app/apps/<slug>/page.tsx`, plus a `layout.tsx` that loads the app's fonts and wraps it in its theme class.

### Styling: each app owns its theme

Apps don't share colors with each other or with the home page.

- Put the app's tokens in `src/apps/<slug>/theme.css`. Define the values on a wrapper class (`.secret-santa { --ss-pine-900: … }`), then expose them to Tailwind with a short prefix (`@theme inline { --color-ss-pine-900: var(--ss-pine-900) }`).
- `@import` the file in `src/app/globals.css`, because Tailwind builds utilities from that one entry point. The values only resolve inside the app's wrapper, so `bg-ss-pine-900` does nothing elsewhere.
- In components, use only the app's prefixed utilities and Tailwind's built-in layout classes, never raw hex values.

## Deploy to Vercel

No configuration needed: every page is static, with no env vars or backend.

- **Git:** push to GitHub/GitLab/Bitbucket, then import the repo at vercel.com/new. Vercel detects Next.js, and every push to `main` deploys.
- **CLI:** `npx vercel` for a preview, `npx vercel --prod` for production.
