# Registration Flow: How It Works

This document explains how a new user signs up in the DevMentor frontend. It covers:

- the flow from step to step
- how each component in it works
- how the password is handled

It describes the code as of **2026-10-04**.

---

## Table of Contents

1. [Short version](#1-short-version)
2. [The steps at a glance](#2-the-steps-at-a-glance)
3. [Where the code lives](#3-where-the-code-lives)
4. [Shared state: `registration-flow.ts`](#4-shared-state-registration-flowts)
5. [The route guard](#5-the-route-guard)
6. [Each step](#6-each-step)
7. [Components on every step](#7-components-on-every-step)
8. [Shared UI components](#8-shared-ui-components)
9. [How every form validates](#9-how-every-form-validates)
10. [Password handling](#10-password-handling)
11. [Where each piece of data is kept](#11-where-each-piece-of-data-is-kept)
12. [Limitations and known quirks](#12-limitations-and-known-quirks)

---

## 1. Short version

- Registration is a **wizard split across four URLs**. Junior developers go through **3 steps**. Mentors go through **4**.
- A small store in [`src/lib/registration-flow.ts`](../src/lib/registration-flow.ts) carries data from one step to the next: the **role**, **name**, **email** and an **email-verified flag**. The store is copied into `sessionStorage`, so it survives a page refresh.
- Every step after the first is **guarded**. If someone opens a step before finishing the earlier ones, they are sent back.
- The **password exists only in the Account form's local React state**. It is never written to storage and never sent over the network. It is discarded when the user leaves that page.
- **There is no backend yet.** No account is created and no email is sent. Any 6 digits pass as a verification code, and the mentor application is thrown away on submit. See [§12](#12-limitations-and-known-quirks).

---

## 2. The steps at a glance

```mermaid
flowchart TD
    start(["User opens /register"]) --> role["Step 1 · Choose Role<br/>/register"]
    role -->|"saves role"| account["Step 2 · Account Details<br/>/register/account"]
    account -->|"saves name + email<br/>emailVerified = false"| verify["Step 3 · Verify Email<br/>/register/verify-email"]
    verify -->|"emailVerified = true"| which{"Which role?"}
    which -->|"junior"| done(["Home page /"])
    which -->|"mentor"| mentor["Step 4 · Mentor Details<br/>/register/mentor-details"]
    mentor -->|"Submit Application"| done
    verify -.->|"Change email link"| account
```

| # | URL | Browser tab title | Who sees it | What it collects |
|---|-----|-------------------|-------------|------------------|
| 1 | `/register` | Choose your role \| DevMentor | Everyone | Role (junior / mentor) |
| 2 | `/register/account` | Account details \| DevMentor | Everyone | Full name, email, password, accepted terms |
| 3 | `/register/verify-email` | Verify your email \| DevMentor | Everyone | 6-digit code |
| 4 | `/register/mentor-details` | Mentor details \| DevMentor | Mentors only | Profile URL, experience, tech stack, bio |

When a user finishes the last step for their role, they are sent to `/`. This path is the `SIGNUP_COMPLETE_PATH` constant.

---

## 3. Where the code lives

```
src/
├─ lib/
│  └─ registration-flow.ts          ← shared state, step order and the route guard
├─ app/
│  ├─ layout.tsx                    ← root layout: fonts, MotionProvider, "%s | DevMentor" title template
│  └─ register/
│     ├─ layout.tsx                 ← wraps every step in AuthShell plus the animated side-panel text
│     ├─ page.tsx                   ← /register                 → <ChooseRoleForm />
│     ├─ account/page.tsx           ← /register/account         → <AccountDetailsForm />
│     ├─ verify-email/page.tsx      ← /register/verify-email    → <VerifyEmailForm />
│     ├─ mentor-details/page.tsx    ← /register/mentor-details  → <MentorDetailsForm />
│     └─ _components/               ← components for the steps ("_" keeps the folder out of routing)
│        ├─ choose-role-form.tsx        role-option.tsx
│        ├─ account-details-form.tsx    password-requirements.tsx
│        ├─ verify-email-form.tsx       otp-input.tsx        resend-code.tsx
│        ├─ mentor-details-form.tsx     tech-stack-select.tsx
│        └─ registration-stepper.tsx    panel-copy.tsx
└─ components/
   ├─ auth/auth-shell.tsx           ← two-column page frame
   ├─ ui/                           ← Field, TextInput, PasswordInput, SelectInput, Checkbox, Button, Icon, MaskIcon
   └─ motion/                       ← FadeIn, MotionProvider
```

### Why the page files are so short

Each `page.tsx` is a **Server Component** that does only two things:

1. It exports `metadata` with the tab title. The root layout's template `"%s | DevMentor"` turns `"Account details"` into `"Account details | DevMentor"`.
2. It renders one **Client Component** form, which is marked `"use client"`.

All the interactive behavior lives in the form components. This keeps metadata on the server while the forms run in the browser.

### Why the steps share one layout

[`register/layout.tsx`](../src/app/register/layout.tsx) wraps all four steps. In the Next.js App Router, a layout **stays mounted** while the user moves between its child pages. So the left brand panel, the logo and the illustration do not re-render or flicker. Only the form on the right changes, and the panel's headline animates to the text for the new step.

---

## 4. Shared state: `registration-flow.ts`

### 4.1 What is stored

```ts
type RegistrationState = {
  role: "junior" | "mentor" | null;
  fullName: string;
  email: string;
  emailVerified: boolean;
};
```

These **four fields are the only data that moves from one step to the next**. Some data is deliberately left out: the password, the terms checkbox, the code and the mentor details. Each of those stays inside the form that owns it (see [§11](#11-where-each-piece-of-data-is-kept)).

### 4.2 How the store works

The store is a small hand-written module, not Redux or Zustand. It has three parts:

| Part | What it is |
|------|------------|
| `snapshot` | A variable in the module that caches the current state |
| `listeners` | A `Set` of callbacks, one for each component that wants to hear about changes |
| `sessionStorage["devmentor:registration"]` | The saved copy, stored as JSON |

**Reading: `useRegistration()`**

This hook is a wrapper around React's `useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)`.

- The first time `getSnapshot()` runs in the browser, it reads `sessionStorage` (in `readSavedState`). It merges the saved data over `INITIAL_STATE` so any missing keys get their defaults, then caches the result in `snapshot`.
- Every later call returns **the same cached object**. This matters because `useSyncExternalStore` compares snapshots by reference. If it got a newly parsed object on every call, React would treat each render as a change and render forever.
- If `sessionStorage` is blocked (for example in some private-browsing modes) or holds broken JSON, a `try/catch` falls back to `INITIAL_STATE`.

**Writing: `updateRegistration(patch)`**

1. Builds a **new** object, `{ ...current, ...patch }`. The new reference is how React notices the change.
2. Saves it to `sessionStorage` as JSON. Errors are ignored, so the flow still works from memory alone.
3. Calls every listener. Every component that uses `useRegistration()` then re-renders with the new state.

```mermaid
sequenceDiagram
    participant Form as Step form
    participant Store as registration-flow.ts
    participant SS as sessionStorage
    participant UI as Other subscribed components
    Form->>Store: updateRegistration({ email })
    Store->>Store: snapshot = new object with email
    Store->>SS: setItem("devmentor:registration", JSON)
    Store->>UI: call each listener
    UI->>Store: getSnapshot()
    Store-->>UI: new snapshot, component re-renders
```

**Why `sessionStorage` and not `localStorage`?**

- It survives a refresh and navigation inside the same tab.
- It belongs to **one tab** and is cleared when that tab closes. A half-finished signup does not stay around forever or leak into other tabs.

### 4.3 Server rendering and hydration

Next.js first renders each page **on the server**, where `window` and `sessionStorage` don't exist.

- `getServerSnapshot()` therefore always returns `INITIAL_STATE`, which is empty.
- During **hydration** (when React takes over the server HTML in the browser), React also uses the server snapshot, so the first browser render matches the HTML. Right after that, it re-renders with the real saved state.

The helper `useIsHydrated()` uses the same hook. It returns `false` on the server and during hydration, and `true` after that. Two parts of the flow depend on it:

- The **route guard** waits for it, so it only decides with the real state (see [§5](#5-the-route-guard)).
- The **stepper** is `invisible` until it is `true`. The server cannot know whether to draw 3 steps (junior) or 4 (mentor).

### 4.4 Example: the stored state after each step

This example follows a user who registers as a mentor. The column shows the contents of `sessionStorage["devmentor:registration"]` after each action:

| Action | Stored state |
|--------|--------------|
| Opens `/register` and clicks **Senior Mentor** | `{ role: "mentor", fullName: "", email: "", emailVerified: false }` |
| Fills in the account form and submits | `{ role: "mentor", fullName: "Ayesha Khan", email: "ayesha@example.com", emailVerified: false }` |
| Types any 6 digits and clicks **Verify** | `{ role: "mentor", fullName: "Ayesha Khan", email: "ayesha@example.com", emailVerified: true }` |
| Fills in mentor details and submits | *(no change)*, then the user is sent to `/` |

The password never appears in this table.

---

## 5. The route guard

**The problem:** a user can type `/register/verify-email` straight into the address bar. Without an email address, that page makes no sense.

**The solution:** every step except the first calls `useRegistrationGuard("<step>")` at the top of its form ([`registration-flow.ts`](../src/lib/registration-flow.ts)). The hook:

1. Reads the registration state.
2. Waits until the page has hydrated.
3. Calls `getStepRedirect(step, state)` to check whether the user may be on this step.
4. If not, calls `router.replace(path)`. It uses **replace** instead of push so the Back button does not return the user to a page they were not allowed on.
5. Returns the state so the form can use it, for example to show the email address.

### The rules

The checks run from top to bottom. **The first one that fails decides the redirect.**

| # | Check | Steps it applies to | If it fails, redirect to |
|---|-------|---------------------|--------------------------|
| 1 | Is this the `role` step? | – | Always allowed |
| 2 | Has a role been chosen? | account, verify-email, mentor-details | `/register` |
| 3 | Is this the `account` step? | – | Allowed |
| 4 | Has an email been entered? | verify-email, mentor-details | `/register/account` |
| 5 | Is this the `verify-email` step? | – | Allowed |
| 6 | Is the role `mentor`? | mentor-details | `/register` |
| 7 | Is `emailVerified` true? | mentor-details | `/register/verify-email` |

**Example:** a junior user opens `/register/mentor-details`. Rule 2 passes because a role is set. Rule 4 passes because an email is set. Rule 6 fails because the role is not mentor, so the user is redirected to `/register`.

**Why wait for hydration?** During hydration the state is still `INITIAL_STATE`, where `role` is `null`. If the guard ran at that point, every hard refresh of `/register/account` would bounce to `/register`, even though `sessionStorage` holds a role.

> **The guard is for user experience, not security.** Anyone can edit `sessionStorage` in DevTools and skip steps. The backend must enforce the real checks, such as "this email really is verified".

---

## 6. Each step

### Step 1: Choose Role (`/register`)

**Components:** `ChooseRoleForm` → `RoleOption` × 2

**How it works**

- The two choices are defined in `ROLE_OPTIONS`:
  - **Junior Developer**: get your code reviewed
  - **Senior Mentor**: guide juniors, which requires admin verification
- The selected role is `registration.role ?? "junior"`. A first-time visitor sees **Junior pre-selected**.
- **Clicking a card saves the choice right away** with `updateRegistration({ role })`. It does not wait for submit. When the user comes back to this page, their earlier choice is still selected.
- **Create Account** (the submit button) saves the selected role again and navigates to `/register/account`. This second save is what stores the default `"junior"` if the user never clicked a card.
- The page uses `useRegistration()` and **not** the guard. It is the entry point, so it is always allowed.
- This page has no stepper. That matches the design.

**`RoleOption`: a card that is a real radio button**

Each card is a `<label>` that wraps a real `<input type="radio" name="role">`. The input is visually hidden with `sr-only`. This gives the card several behaviors for free:

- Clicking anywhere on the card selects it, because that is how a label behaves.
- The arrow keys move between the two options.
- Screen readers announce it as "radio button, 1 of 2".
- Tailwind's `has-focus-visible:` variant draws the focus ring on the card when the hidden radio has keyboard focus.
- The icon is drawn with `MaskIcon`, which uses the SVG as a CSS mask. Its color follows the text color, so it changes from slate to brand blue when the card is selected. The check dot appears with a spring animation.

---

### Step 2: Account Details (`/register/account`)

**Components:** `AccountDetailsForm`, `Field`, `TextInput`, `PasswordInput`, `PasswordRequirements`, `Checkbox`, `Button`, `RegistrationStepper`

**Fields and rules**

| Field | Input | Rule | Error messages |
|-------|-------|------|----------------|
| Full Name | `TextInput`, `autoComplete="name"` | Not blank after trimming | "Enter your full name" |
| Email | `TextInput type="email"`, `autoComplete="email"` | Not blank, and matches `^[^\s@]+@[^\s@]+\.[^\s@]+$` | "Enter your email address" / "Enter a valid email address" |
| Password | `PasswordInput`, `autoComplete="new-password"` | Not empty, and passes every rule in `PASSWORD_RULES` | "Create a password" / "Password doesn't meet all the requirements" |
| Confirm Password | `PasswordInput`, `autoComplete="new-password"` | Not empty, and exactly equal to the password | "Confirm your password" / "Passwords don't match" |
| Terms checkbox | `Checkbox` | Must be checked | "Please accept the Terms & Privacy Policy to continue" |

In plain words, the email pattern means: some characters (no spaces and no `@`), then `@`, then a domain with at least one dot. It is loose on purpose, because real proof that the email works comes from the verification step.

**Starting values:** the name and email come from the store. That fills them in when the user comes back through **Change email**. The password, the confirmation and the checkbox **always start empty**.

**When the user submits with no errors** ([`account-details-form.tsx`](../src/app/register/_components/account-details-form.tsx)):

```ts
updateRegistration({
  fullName: values.fullName.trim(),
  email: values.email.trim(),
  emailVerified: false,
});
startTransition(() => router.push(STEP_PATHS["verify-email"]));
```

- The name and email are **trimmed** before they are saved.
- `emailVerified` is **reset to `false`** on every submit. A user who goes back and changes their email has to verify again.
- The password, the confirmation and the terms value are **not saved**.

**Other buttons and links on this page**

- **Continue with GitHub**: a placeholder with no click handler yet.
- **Log in.**: links to `/login`, which does not exist yet.

---

### Step 3: Verify Email (`/register/verify-email`)

**Components:** `VerifyEmailForm`, `OtpInput`, `ResendCode`, `FieldError`, `Button`, `RegistrationStepper`

**How it works**

- The page shows the **masked email**: `maskEmail("ayesha@example.com")` returns `a***@example.com`. If no email is available, it says "your email".
- **Change email** links back to `/register/account`. The name and email are filled in there, but the password has to be typed again.
- The code is kept as an array of 6 strings, `["", "", "", "", "", ""]`. The code is complete when `code.every(Boolean)` is true.
- **If the user submits an incomplete code:**
  - the error "Enter the 6-digit code from your email" appears;
  - the boxes **shake**, using Framer Motion's `useAnimate` with x-offset keyframes;
  - the **first empty box** gets focus.
- **If the user submits a complete code:** `updateRegistration({ emailVerified: true })` runs. A junior is then sent to `/` and a mentor to `/register/mentor-details`.
- **The code is never checked against anything.** Any 6 digits pass for now.

**`OtpInput`: six boxes that behave like one field**

| What the user does | What happens |
|--------------------|--------------|
| Types a digit in an empty box | The digit fills the box and focus moves to the next box |
| Types a digit in a filled box | The new digit replaces the old one and focus moves on |
| Types a letter or symbol | It is ignored, because anything that isn't a digit is removed |
| Presses Backspace on a filled box | The box is cleared |
| Presses Backspace on an empty box | The **previous** box is cleared and gets focus |
| Presses ← or → | Focus moves between the boxes |
| Pastes `123456` or `123-456` | Anything that isn't a digit is removed, and the digits fill the boxes from the current one onward |
| Uses the browser or phone's "fill code" suggestion | The first box has `autoComplete="one-time-code"`, so the whole code goes into it and is spread across the boxes |
| Clicks or tabs into a box | The box's content is selected, so typing replaces it |

Implementation details:

- `inputMode="numeric"` shows a number keypad on phones. The inputs stay `type="text"`, because `type="number"` would allow `e`, `+` and `-` and would show spinner arrows.
- Each box has an `aria-label` such as "Digit 3 of 6".
- An array of refs (`inputs.current`) is used to move focus between boxes.

**`ResendCode`: the cooldown timer**

- It counts down from **45 seconds** (`RESEND_COOLDOWN_SECONDS`) and shows the time as `m:ss`, for example `0:45`.
- Each second, a `setTimeout` lowers the count. That state change schedules the next timeout. The cleanup function cancels any pending timeout when the component unmounts.
- At `0` the timer changes to "Didn't get the code? **Resend code**". Clicking it restarts the 45 seconds. **No code is actually sent yet.**
- "Code expires in 10 minutes." is fixed text.

---

### Step 4: Mentor Details (`/register/mentor-details`, mentors only)

**Components:** `MentorDetailsForm`, `Field`, `TextInput`, `SelectInput`, `TechStackSelect`, `Button`, `RegistrationStepper`

| Field | Input | Rule | Error messages |
|-------|-------|------|----------------|
| GitHub / LinkedIn URL | `TextInput type="url"` | Required, and must be on `github.com` or `linkedin.com` (subdomains such as `www.` are allowed) | "Add your GitHub or LinkedIn profile link" / "Enter a valid GitHub or LinkedIn profile URL" |
| Years of Experience | `SelectInput` with 1-2, 3-5, 6-9 and 10+ years | Required | "Select your experience range" |
| Expertise / Tech Stack | `TechStackSelect`, a list of 22 technologies | Pick at least one | "Select at least one technology" |
| Short Bio | `<textarea maxLength={300}>` with a live `n / 300` counter | Not blank after trimming | "Add a short bio" |

**How `isProfileUrl` checks the URL**

1. It adds `https://` if the user did not type a protocol.
2. It parses the result with `new URL(...)`. If that fails, the URL is invalid.
3. It checks the hostname against `(^|\.)(github|linkedin)\.com$`.

| Input | Result |
|-------|--------|
| `github.com/ayesha` | ✅ |
| `https://www.linkedin.com/in/ayesha` | ✅ |
| `gitlab.com/ayesha` | ❌ |
| `github.com.evil.io` | ❌ |
| `github.com` (no profile path) | ✅ The path is not checked |

**On submit:** the user is sent to `/`. **The data is not saved or sent anywhere.** It is discarded until an API exists.

**`TechStackSelect`: a custom multi-select**

- **When closed,** it shows the selected technologies as chips. Each chip has an × button to remove it. Next to them is a toggle button with a chevron, which shows a placeholder when nothing is selected.
- The toggle button has `id="techStack"`, so the field's `<label htmlFor="techStack">` points to it. It also has `aria-expanded` and `aria-controls`.
- **When open,** the panel lists every technology as a toggle button with `aria-pressed`. Clicking a button adds or removes that technology. The panel stays open so the user can pick several.
- **The panel closes when:**
  - the user clicks outside it (a `pointerdown` listener on `document`, attached only while the panel is open);
  - the user presses **Escape** (focus returns to the toggle button);
  - focus leaves the component with Tab (`onBlur` checks `relatedTarget`).
- Chips animate in and out with `AnimatePresence` and `layout`.

---

## 7. Components on every step

### `RegistrationStepper`: the progress bar

- It appears on the **account**, **verify-email** and **mentor-details** steps, but not on the role step.
- It shows **3 steps for juniors**, because "Mentor Details" is filtered out, and **4 for mentors**.
- Each step has one of three states:
  - **complete**: a filled circle with a ✓ and a blue label
  - **current**: a light-blue circle with the step number
  - **upcoming**: an outlined circle
- **Animation:** each connecting line animates from how it looked on the **previous** step (`from`) to how it should look **now** (`to`). This makes the progress look like it grows into the new step. The line leading into the active step stops at 80% (`ACTIVE_CONNECTOR_FILL`), as in the design. The ✓ for the step just finished pops in with a spring.
- **Accessibility:**
  - it is a `<nav aria-label="Registration progress">` containing an `<ol>`;
  - the current step has `aria-current="step"`;
  - finished steps start with a screen-reader-only "Completed: ".
- It stays hidden until hydration finishes (see [§4.3](#43-server-rendering-and-hydration)).

### `RegistrationPanelCopy`: the side-panel headline

- `PANEL_COPY` holds a headline and description for each step.
- It finds the current step with `useSelectedLayoutSegment()`, which returns the URL segment one level below `/register`:

  | URL | Segment | Copy shown |
  |-----|---------|------------|
  | `/register` | `null` | role |
  | `/register/account` | `"account"` | account |
  | `/register/verify-email` | `"verify-email"` | verify-email |
  | `/register/mentor-details` | `"mentor-details"` | mentor-details |

- It lives in the **layout**, which stays mounted between steps. So `AnimatePresence mode="wait"` can slide the old text up and out before the new text slides in.

### `AuthShell`: the page frame

- **Large screens (`lg` and up):** a brand panel on the left that stays fixed while the page scrolls. It holds the gradient, the logo (which links home), the step headline, an illustration and a blueprint-grid background. The form column sits on the right and is at most about 656px wide.
- **Smaller screens:** the brand panel is hidden. A slim `MobileBrandBar` with the logo appears at the top instead.

---

## 8. Shared UI components

| Component | File | What it does |
|-----------|------|--------------|
| `Field` | `components/ui/field.tsx` | Wraps a label, the input, an optional hint and an animated error. It uses the IDs `{id}-hint` and `{id}-error`. |
| `FieldError` | same file | The animated error line with an icon. It is also used on its own for the checkbox and the code boxes. |
| `describedBy(id, { hint, error })` | same file | Builds the `aria-describedby` value from whichever hint and error exist. |
| `TextInput` | `components/ui/text-input.tsx` | An `<input>` with an icon on the left and an optional slot on the right. |
| `PasswordInput` | `components/ui/password-input.tsx` | A `TextInput` with a show/hide toggle (see [§10.3](#103-the-input-passwordinput)). |
| `SelectInput` | `components/ui/select-input.tsx` | A native `<select>` with an icon and a disabled placeholder option. The text stays grey until the user picks something. |
| `Checkbox` | `components/ui/checkbox.tsx` | A native checkbox restyled with `appearance-none`. The tick icon appears through `peer-checked`. |
| `Button` | `components/ui/button.tsx` | Comes in `primary`, `deep` and `outline` variants. With `loading`, it shows a spinner and sets `disabled` and `aria-busy`. Its default **`type="button"`**, so only buttons marked `type="submit"` submit a form. This is why the GitHub buttons never submit a form by accident. |
| `FadeIn` | `components/motion/fade-in.tsx` | Fades in and slides up slightly when it mounts. |
| `MotionProvider` | `components/motion/motion-provider.tsx` | Sets `reducedMotion="user"` for the whole app, so Framer Motion follows the operating system's "reduce motion" setting. |

---

## 9. How every form validates

Steps 2 and 4 use the same recipe. Once you understand it, you understand both forms.

1. **`<form noValidate>`** turns off the browser's own validation pop-ups, so the app's messages always look the same.
2. **All the values live in one `useState` object.** A typed helper, `setValue(key, value)`, updates one field at a time.
3. **Errors are calculated from the values on each render, never stored:**
   ```ts
   const errors = hasSubmitted ? validate(values) : {};
   ```
   - **Before the first submit:** no errors are shown, so the user is not nagged while still typing.
   - **After the first submit:** `validate` runs on every render. An error disappears **the moment** the field becomes valid, and comes back if it becomes invalid again.
4. **On a submit with errors,** the **first invalid field gets focus**, following the order of the `FIELDS` array (the same order as on screen). This works because each input's `id` is the same as its field key.
5. **Accessibility:** invalid inputs get `aria-invalid`. `aria-describedby` points to the error and hint text, so screen readers read the message out.
6. **On a valid submit,** the form saves to the store if that step needs it, then calls `startTransition(() => router.push(next))`. The transition's `isPending` value drives the button's `loading` prop. The button shows a spinner and stays disabled until the next page is ready, which **prevents double submits**.

Step 3 (Verify Email) uses a simpler version of this: one "is the code complete?" rule, plus the shake animation.

---

## 10. Password handling

### 10.1 Lifecycle

```mermaid
flowchart LR
    type["User types password"] --> state["Local useState<br/>inside AccountDetailsForm"]
    state --> checklist["PasswordRequirements<br/>live checklist"]
    state --> validate["validate() on submit"]
    validate -->|"invalid"| errors["Error shown on the field<br/>and the field gets focus"]
    validate -->|"valid"| save["updateRegistration()<br/>name + email only"]
    save --> nav["Go to /register/verify-email"]
    nav --> gone["Form unmounts<br/>password is discarded"]
```

### 10.2 The rules

The rules are defined once, as `PASSWORD_RULES` in [`password-requirements.tsx`](../src/app/register/_components/password-requirements.tsx). Both the **live checklist** and the **submit check** use this one list, so they can never disagree.

| Rule shown to the user | Test | Passes | Fails |
|------------------------|------|--------|-------|
| 8+ characters | `password.length >= 8` | `abcdefg1!` | `ab1!` |
| A number | `/\d/` | `secret1!` | `secret!!` |
| A special character | `/[^A-Za-z0-9\s]/` | `password1!`, `pässword1` | `password1`, `pass word1` |

**"Special character" in plain words:** any character that is **not** an English letter, a digit or whitespace.

- Symbols such as `! @ # $ _ -` count.
- So do accented and non-Latin letters, such as `é`, `ü` and `ä`.
- **Spaces are allowed** in a password, but they **do not count** as a special character.

**Not required:** uppercase letters, and any maximum length.

**Adding a rule** means adding one `{ label, test }` object to the array. The checklist and the submit check both pick it up automatically.

### 10.3 The input: `PasswordInput`

- It wraps `TextInput` with a lock icon and starts as `type="password"`, so the characters are masked.
- **The eye button** switches between `type="text"` and `type="password"`.
  - The icon is `eye-off` while the password is hidden and `eye` while it is shown.
  - The button has `aria-label="Show password"` and `aria-pressed={isVisible}`. A screen reader announces it as "Show password, toggle button, pressed / not pressed".
  - The button is `type="button"`, so clicking it never submits the form.
- **Each `PasswordInput` has its own visibility state.** The Password and Confirm Password fields can be shown or hidden separately.
- **Both fields use `autoComplete="new-password"`.** This tells browsers and password managers that a new password is being created. They offer to generate a strong one, and they don't fill in an old saved password.

### 10.4 The live checklist: `PasswordRequirements`

- It is always visible under the password field and is re-checked **on every keystroke**, before any submit.
- When a rule is met, its dot turns brand blue with a short "pop" (scale) animation. When it is not met, the dot is grey.
- Each item has screen-reader-only text, **"(done)"** or **"(missing)"**, so the status is not shown by color alone.
- The checklist's `id="password-requirements"` is listed in the password input's `aria-describedby`. A screen reader reads the requirements when the field gets focus.

### 10.5 Checks on submit

These run in this order inside `validate()`:

1. The password is empty → "Create a password"
2. Any rule fails → "Password doesn't meet all the requirements"
3. The confirmation is empty → "Confirm your password"
4. The confirmation does not equal the password → "Passwords don't match"

**The password is never trimmed.** Spaces at the start or end are part of the password. The name and email, by contrast, *are* trimmed. The confirmation must match **exactly**, including letter case and spaces.

### 10.6 Where the password is (and is not) kept

| Location | Holds the password? |
|----------|---------------------|
| `AccountDetailsForm` local `useState` | ✅ Only while the user is on that page |
| Registration store / `sessionStorage` | ❌ `RegistrationState` has **no password field**, so TypeScript rejects `updateRegistration({ password })` |
| `localStorage`, cookies, the URL | ❌ |
| Network requests | ❌ The code makes no API calls |

What this means in practice:

- When the user moves on to Verify Email, `AccountDetailsForm` **unmounts**. Its state, including the password, is discarded.
- If the user comes back through **Change email** or the Back button, the name and email are filled in but **both password fields are empty**, so the password has to be typed again. This is a deliberate trade-off: a password kept in web storage could be read by any script running on the page.
- Refreshing the account page also clears the password.

### 10.7 What about hashing?

The frontend does **no hashing**, and that is correct. **Hashing belongs on the server.**

If the browser hashed the password before sending it, that hash would simply become the password the server accepts. Anyone who stole the hash could log in with it. So hashing in the browser adds no real protection.

The standard pattern is:

1. The browser sends the password over **HTTPS**.
2. The server checks the rules again.
3. The server hashes the password with a slow algorithm (**bcrypt** or **Argon2**) before storing it.

### 10.8 When the backend is connected

- Send the name, email and password from `AccountDetailsForm`'s `handleSubmit` in the **request body**, never in the URL or query string.
- **Check the same password rules on the server again.** The checks in the browser can be bypassed.
- **Keep the password out of `RegistrationState` and `sessionStorage`.**
- Show server errors, such as "email already registered", through the existing `errors` and `Field` setup, so they look like every other validation message.
- Keep the button in its loading state while the request runs, so the user cannot submit twice.

---

## 11. Where each piece of data is kept

| Data | Collected in | Kept in | Survives refresh? | Sent to a server? |
|------|--------------|---------|-------------------|-------------------|
| `role` | Step 1 | Store + `sessionStorage` | ✅ | ❌ |
| `fullName` (trimmed) | Step 2 | Store + `sessionStorage` | ✅ | ❌ |
| `email` (trimmed) | Step 2 | Store + `sessionStorage` | ✅ | ❌ |
| `password` / `confirmPassword` | Step 2 | Form's local state only | ❌ | ❌ |
| `acceptedTerms` | Step 2 | Form's local state only | ❌ | ❌ |
| The 6-digit code | Step 3 | Form's local state only | ❌ | ❌ It is never checked |
| `emailVerified` | Step 3 | Store + `sessionStorage` | ✅ | ❌ |
| `profileUrl`, `experience`, `techStack`, `bio` | Step 4 | Form's local state only | ❌ | ❌ Discarded on submit |

---

## 12. Limitations and known quirks

### Not connected yet (no backend)

1. **No account is created and no email is sent.**
2. **The code is not checked.** Any 6 digits pass.
3. **Resend code** only restarts the 45-second timer. "Expires in 10 minutes" is fixed text.
4. **The mentor application is discarded** on submit. Nothing implements the admin verification mentioned on the role card.
5. **Continue with GitHub** buttons have no handler.
6. The **`/login`** and **`/terms`** links go to pages that don't exist yet (404).

### Behavior to be aware of

7. **The state is never cleared after signup finishes.** `sessionStorage` keeps the role, name, email and `emailVerified` until the tab is closed. Opening `/register` again shows the old choices, and the user can jump straight to later steps.
8. **The account form is only filled in after in-app navigation.**
   - After a **hard refresh** of `/register/account`, the Full Name and Email inputs start **empty**, even though the values are saved.
   - The reason: `AccountDetailsForm` reads them once, in its `useState` initializer. That runs during the hydration render, when the store still returns the empty server snapshot.
   - Moving between pages inside the app (for example with **Change email**) does not hydrate, so the fields are filled in correctly.
   - The role page has a similar effect: after a hard refresh it shows Junior selected for a moment, then switches to a saved Mentor choice.
9. **The page can appear briefly before a guard redirect.** The redirect runs in a `useEffect`, which happens after the first render.
10. **The guards only run in the browser**, so they can be bypassed by editing `sessionStorage` (see [§5](#5-the-route-guard)).
11. **The mentor-detail inputs and the code digits are lost on refresh**, because they live only in local state.
