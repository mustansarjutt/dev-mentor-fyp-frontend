# DevMentor frontend

Next.js frontend for developer registration, mentor applications, and the dashboard.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set `API_URL` to the backend address.
3. Run `npm run dev`. If the backend uses port 3000, run `npm run dev -- --port 3001`.
4. Open the frontend address printed in the terminal.

## Where files belong

```text
src/
  app/                  Pages, layouts, and route error boundaries
    (auth)/             Login, password reset, and signup routes sharing the auth layout
    dashboard/          Dashboard and profile routes
    page.tsx            Homepage
  components/
    auth/               Auth forms and registration state
    dashboard/          Dashboard navigation and profile forms
    home/               Homepage sections
    button.tsx          Shared buttons and button styles
    field.tsx           Shared labels, field errors, and focus helpers
    inputs.tsx          Text, password, and select inputs
    use-form.ts         Shared form values, validation state, and error handling
    ...                 Other shared UI components
  lib/
    api.ts              Backend requests and endpoint functions
    api-errors.ts       Backend error handling
    api-types.ts        Backend request and response types
    auth-actions.ts     Login, password reset, and logout actions
    registration-actions.ts
    profile-actions.ts
    session.ts          Server-side authentication cookies
    viewer.ts           Current dashboard user
    validation.ts       Shared validation rules
    action-result.ts    Server action result types
    cn.ts               Class name helper
```

Keep feature UI in its existing component folder. Shared UI belongs directly in `components`, and server actions and data helpers belong in `lib`. Import across folders with `@/`; use relative imports for files in the same folder.

Forms keep their validation rules and submission flow locally. Use `useForm` for the repeated value and error state, and `validation.ts` for rules shared by the client and server. The API helper handles response parsing and session cookies; endpoint functions declare the request details.

The folders under `app` define URLs. Keep the nested registration route folders so existing signup links continue to work. The `(auth)` route group applies the shared authentication layout without adding a URL segment.

Registration state is owned by the signup layout. Non-password draft values survive a page reload through session storage; passwords stay in memory. Completion clears the saved draft.

## Checks

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`
- `npm run test:snippets` (Node.js 22.18+; validation, pagination, and safe highlighting)
- `npm run test:e2e` (after building; posting, editing, pagination, error recovery, and mobile layout)

Browser tests start an isolated in-memory API on port 3909 and the production frontend on port 3008. They do not use the real backend or database. Install a browser with `npx playwright install chromium`, or use an installed browser by setting `PLAYWRIGHT_CHANNEL` to `chrome` or `msedge`.

## Code snippets

The snippets workspace at `/dashboard/snippet` lists the authenticated user's snippets, ten per page. `/dashboard/snippet/new` posts a single snippet through the existing backend. Titles are limited to 150 characters, descriptions to 500, and code to 2,000. Descriptions are required; tags are submitted as an empty selection.

CodeMirror loads only in the creation form and imports language support on demand. Tab keeps its normal focus-navigation behavior; Enter applies automatic indentation. Saved snippets use server-only Shiki highlighting, with escaped plain text as a fallback. The code itself is stored as raw source. Supported languages are JavaScript, TypeScript, Python, Java, and C++.

## Backend integration status

Registration, email verification, login, password reset, mentor applications, and profile changes call the backend. Account settings support name changes, avatar upload/removal (JPEG, PNG or WebP up to 5 MB), password changes, and editing existing mentor profiles. Changing a mentor's GitHub URL restarts approval, as enforced by the backend. GitHub sign-in is not connected yet.
