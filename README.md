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

The folders under `app` define URLs. Keep the nested registration route folders so existing signup links continue to work. The `(auth)` route group applies the shared authentication layout without adding a URL segment.

Registration state is owned by the signup layout. Non-password draft values survive a page reload through session storage; passwords stay in memory. Completion clears the saved draft.

## Checks

- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

## Backend integration status

Registration, email verification, login, password reset, and mentor applications call the backend. Profile name, photo, and password actions are currently placeholders and do not persist changes. GitHub sign-in is not connected yet.
