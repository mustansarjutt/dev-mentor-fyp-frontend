# Auth API — Frontend Integration Guide

This document describes every endpoint of the **auth module**, how the session cookie works, and — in detail — how OTP codes, resending and cooldowns behave, so the frontend can mirror the backend exactly.

- **Base URL (dev):** `http://localhost:3000` (no global prefix — routes are `/auth/...`, `/users/...`)
- **Body format:** JSON (`Content-Type: application/json`)
- **Auth mechanism:** HttpOnly cookie named `access_token` (no `Authorization` header)

---

## Table of contents

1. [Quick reference](#1-quick-reference)
2. [How authentication works (cookies)](#2-how-authentication-works-cookies)
3. [Common response & error format](#3-common-response--error-format)
4. [The `user` object](#4-the-user-object)
5. [OTP system — codes, resend, cooldown, attempts](#5-otp-system--codes-resend-cooldown-attempts)
6. [Endpoints](#6-endpoints)
   - [POST /auth/register](#post-authregister)
   - [POST /auth/verify-otp](#post-authverify-otp)
   - [POST /auth/login](#post-authlogin)
   - [POST /auth/logout](#post-authlogout)
   - [POST /auth/forgot-password](#post-authforgot-password)
   - [POST /auth/reset-password](#post-authreset-password)
   - [PATCH /auth/change-password](#patch-authchange-password)
7. [Flows step by step](#7-flows-step-by-step)
8. [Related user-module endpoints used by the auth flows](#8-related-user-module-endpoints-used-by-the-auth-flows)
9. [Frontend checklist](#9-frontend-checklist)
10. [Known limitations](#10-known-limitations)
11. [TypeScript types](#11-typescript-types)

---

## 1. Quick reference

| Method | Path | Auth | Success | Sets / clears cookie | Purpose |
|---|---|---|---|---|---|
| POST | `/auth/register` | Public | `200` | — | Validate details, cache them, email a registration OTP |
| POST | `/auth/verify-otp` | Public | `201` | **Sets** | Verify the OTP, create the account, log the user in |
| POST | `/auth/login` | Public | `200` | **Sets** | Log in with email + password |
| POST | `/auth/logout` | Public | `200` | **Clears** | Log out |
| POST | `/auth/forgot-password` | Public | `200` | — | Email a password-reset OTP |
| POST | `/auth/reset-password` | Public | `200` | — | Set a new password using the reset OTP |
| PATCH | `/auth/change-password` | **Logged in** | `200` | — | Change password using the current password |

> ⚠️ `verify-otp` returns **201**, all other POSTs return **200**. Treat any `2xx` as success.

---

## 2. How authentication works (cookies)

### The cookie

On successful `login` or `verify-otp`, the response contains:

```http
Set-Cookie: access_token=<jwt>; Max-Age=86400; Path=/; Expires=<date>; HttpOnly; SameSite=Lax
```

| Attribute | Value | Meaning for the frontend |
|---|---|---|
| Name | `access_token` | — |
| `HttpOnly` | yes | **JavaScript cannot read it.** `document.cookie` will not show it. Don't try to read/store the token. |
| `Secure` | production only | In production the API must be served over HTTPS. |
| `SameSite` | `Lax` | Sent on same-site requests. Frontend and API must be on the **same site** (see below). |
| `Path` | `/` | Sent to every API route. |
| `Max-Age` | `JWT_EXPIRES_IN` (default **86400 s = 24 h**) | Session length. There is **no refresh token** — after it expires the user must log in again. |

### What the frontend must do

1. **Send credentials on every request:**
   ```ts
   fetch(`${API}/users/me`, { credentials: 'include' });
   // axios
   axios.create({ baseURL: API, withCredentials: true });
   ```
2. **Do not** send an `Authorization` header — it is ignored.
3. **Do not** store a token anywhere (no localStorage / sessionStorage). The browser handles the cookie.
4. **Detect "logged in" by calling `GET /users/me`** on app load: `200` = logged in, `401` = not logged in.
5. **Handle `401` globally** (interceptor) → clear client state, redirect to login.

### CORS & deployment requirements

- The frontend origin must be listed in the server's `CORS_ORIGINS` env (comma-separated, `*` is **not allowed**). Default: `http://localhost:5173`.
- **Dev:** `http://localhost:5173` → `http://localhost:3000` works (different ports are still the same site).
- **Production:** host frontend and API on the same site, e.g. `app.example.com` + `api.example.com`, or proxy `/api` through the frontend host. Two unrelated domains (e.g. `*.vercel.app` + `*.onrender.com`) will **not** work with `SameSite=Lax`.

### Errors from the auth guard (any protected route)

| Status | `message` | When |
|---|---|---|
| `401` | `Missing access token` | No `access_token` cookie (not logged in, logged out, cookie expired) |
| `401` | `Invalid or expired access token` | Token tampered/expired, or the user was deleted |
| `403` | `Your account has been suspended` | Account suspended by an admin |

---

## 3. Common response & error format

### Success

Every auth endpoint returns a JSON object with a human-readable `message` (safe to show in a toast), plus `user` where relevant:

```json
{ "message": "Logged in successfully", "user": { "...": "..." } }
```

### Errors

Errors use NestJS's standard shape. **`message` is a `string` for business errors and a `string[]` for validation errors** — normalise it:

```json
// Business error (e.g. 400, 401, 403, 409)
{ "statusCode": 409, "message": "An account with this email already exists", "error": "Conflict" }

// Validation error (400) — message is an ARRAY
{
  "statusCode": 400,
  "message": [
    "email must be an email",
    "Password must be at least 8 characters and contain an uppercase letter, a lowercase letter, a number and a special character"
  ],
  "error": "Bad Request"
}

// 429 (cooldown) — note: no "error" field
{ "statusCode": 429, "message": "An OTP was sent recently. Please wait a minute before trying again" }

// 500
{ "statusCode": 500, "message": "Internal server error" }
```

```ts
const toMessages = (m: string | string[]) => (Array.isArray(m) ? m : [m]);
```

### Validation rules that apply everywhere

- **Unknown fields are rejected.** Sending a field the endpoint doesn't accept gives `400` with `"property <name> should not exist"`. Only send the documented fields.
- **Emails are normalised** server-side (trimmed + lower-cased). `" Sara@Example.com "` and `"sara@example.com"` are the same account.
- **Names are trimmed** server-side.

### Password rules (register, reset, change)

| Rule | Message on failure |
|---|---|
| ≥ 8 chars, at least 1 uppercase, 1 lowercase, 1 number, 1 special character | `Password must be at least 8 characters and contain an uppercase letter, a lowercase letter, a number and a special character` |
| ≤ 72 chars | `Password must be at most 72 characters` |

Mirror these rules in the frontend form for instant feedback.

---

## 4. The `user` object

Returned by `verify-otp` and `login` (the auth module returns **identity fields only**):

```json
{
  "id": "6f1c2b0e-4a7d-4b8e-9c3a-2d1e5f7a9b10",
  "firstName": "Sara",
  "lastName": "Ahmed",
  "email": "sara@example.com",
  "role": "SENIOR_MENTOR",
  "avatarUrl": null,
  "createdAt": "2026-10-04T10:15:00.000Z",
  "updatedAt": "2026-10-04T10:15:00.000Z"
}
```

| Field | Type | Notes |
|---|---|---|
| `id` | `string` (UUID) | |
| `firstName`, `lastName` | `string` | |
| `email` | `string` | Lower-cased |
| `role` | `"JUNIOR_DEVELOPER" \| "SENIOR_MENTOR" \| "ADMIN"` | `ADMIN` cannot self-register |
| `avatarUrl` | `string \| null` | Cloudinary URL |
| `createdAt`, `updatedAt` | `string` (ISO 8601) | |

> ℹ️ **Auth responses do NOT include `mentorProfile`.** After `login` or `verify-otp`, call [`GET /users/me`](#get-usersme) to get the full profile (including the mentor's application/approval state) and decide where to route the user.

---

## 5. OTP system — codes, resend, cooldown, attempts

Two independent OTP "purposes" use the same engine:

| Purpose | Issued by | Verified by |
|---|---|---|
| **Registration** | `POST /auth/register` | `POST /auth/verify-otp` |
| **Password reset** | `POST /auth/forgot-password` | `POST /auth/reset-password` |

Each purpose is tracked **per email**. A registration code and a reset code for the same email never interfere.

### 5.1 The numbers

| Setting | Value | Meaning |
|---|---|---|
| Code format | **6 digits** (`000000`–`999999`, may start with `0`) | Always send as a **string**, e.g. `"012345"`. |
| Code lifetime | **10 minutes** from when it was issued | After that: `400 Invalid or expired OTP`. |
| Resend cooldown | **60 seconds** from the last *successful* send | A new code cannot be issued for the same email + purpose during this window. |
| Max wrong attempts | **5** per code | The 5th wrong attempt destroys the code. |

### 5.2 There is no dedicated "resend OTP" endpoint

**Resending = calling the issuing endpoint again:**

| Flow | How to resend | During cooldown |
|---|---|---|
| Registration | `POST /auth/register` again **with the full original body** (names, email, password, role) | **`429`** `An OTP was sent recently. Please wait a minute before trying again` |
| Password reset | `POST /auth/forgot-password` again with the email | **`200` with the usual generic message, but NO email is sent** (silent) |

Consequences for the frontend:

- **Keep the registration form data in memory** (component/store state — never localStorage) until the OTP is verified, so the "Resend code" button can re-POST it.
- For password reset the backend **never tells you** the cooldown is active. The frontend **must run its own 60 s timer** and disable "Resend" until it finishes, otherwise the user clicks resend, sees "sent", and no email arrives.

### 5.3 What a resend does

When a resend succeeds (outside the cooldown):

1. A **brand-new code** is generated and emailed.
2. **The previous code stops working immediately.** Only the latest code is valid.
3. The **10-minute lifetime restarts** for the new code.
4. The **wrong-attempt counter resets to 0**.
5. A new **60 s cooldown** starts.
6. *(Registration only)* The cached account details are **replaced** with the body of this latest request.

### 5.4 Wrong codes and lockout

| Situation | Response | Counts as attempt? |
|---|---|---|
| Wrong code, attempts 1–4 | `400` `Invalid or expired OTP` | Yes |
| Wrong code, **5th** attempt | `400` `Too many incorrect attempts. Please request a new OTP` → code **deleted** | Yes (last one) |
| Code expired (> 10 min) | `400` `Invalid or expired OTP` | No |
| No code was ever requested / already used / deleted after lockout | `400` `Invalid or expired OTP` | No |
| Code is not exactly 6 digits | `400` (validation) `otp must be a 6 digit code` | No |

Important details:

- **Wrong and expired codes return the same message.** The frontend can't tell them apart from the response — use your own expiry timer (5.6) to show a better hint ("Your code has expired, request a new one").
- **The backend does not return "attempts remaining".** If you want to show it, count locally (it won't be accurate across devices/tabs).
- **After a lockout the cooldown is cleared** — the user can request a new code **immediately** (no 429). For registration, the cached details are deleted too, so the frontend must re-send the full register body.
- A **correct** code is single-use: it's consumed on success.

### 5.5 When the email fails to send

If the mail server fails during `register` or `forgot-password`, the API returns **`500`** and **rolls back**: the code is deleted **and the cooldown is cleared**. The user can retry right away — re-enable the button and show "We couldn't send the email, please try again".

### 5.6 Timeline example (registration)

```
t = 0:00  POST /auth/register          → 200, code A emailed
                                          A valid until 10:00, resend locked until 1:00
t = 0:30  POST /auth/register (resend) → 429 (cooldown)          A still valid
t = 1:10  POST /auth/register (resend) → 200, code B emailed
                                          A is now INVALID
                                          B valid until 11:10, resend locked until 2:10
t = 2:00  POST /auth/verify-otp (A)    → 400 Invalid or expired OTP   (attempt 1 of 5 on B)
t = 2:30  POST /auth/verify-otp (B)    → 201, account created, cookie set
```

### 5.7 OTP lifecycle

```mermaid
stateDiagram-v2
    [*] --> Active: register / forgot-password (200)
    Active --> Active: wrong code, attempts 1-4 (400 Invalid or expired OTP)
    Active --> Active: resend after 60s (new code, old one invalid, attempts reset)
    Active --> Used: correct code
    Active --> Expired: 10 minutes pass
    Active --> Locked: 5th wrong code (400 Too many incorrect attempts)
    Used --> [*]
    Expired --> [*]: request a new code (allowed once 60s cooldown has passed)
    Locked --> [*]: code deleted, cooldown cleared, request a new code immediately
```

### 5.8 Recommended OTP screen behaviour

| UI element | Behaviour |
|---|---|
| **Resend button** | Disabled with a 60 s countdown after every successful send (`200`). Store the send timestamp so a page refresh keeps the countdown. |
| On `429` | Keep/restore the countdown; show the server message. (No `Retry-After` header — assume up to 60 s from your last successful send.) |
| **Expiry hint** | Show "Code expires in mm:ss" starting at 10:00 from the last successful send. When it hits 0, prompt the user to resend. |
| On `Too many incorrect attempts…` | Clear the input, stop the expiry timer, **enable Resend immediately**. |
| On `Invalid or expired OTP` | Show the message; if your expiry timer has elapsed, say the code expired. |
| Input | Numeric, exactly 6 characters, keep leading zeros (send as string). |

---

## 6. Endpoints

### POST /auth/register

Step 2 of sign-up. Validates the account details, caches them for 10 minutes, and emails a 6-digit code. **No account is created yet.**

**Auth:** Public  **Success:** `200`

#### Request body

| Field | Type | Required | Rules |
|---|---|---|---|
| `firstName` | string | ✅ | trimmed, non-empty, ≤ 50 chars |
| `lastName` | string | ✅ | trimmed, non-empty, ≤ 50 chars |
| `email` | string | ✅ | valid email, ≤ 254 chars (normalised to lower-case) |
| `password` | string | ✅ | [password rules](#password-rules-register-reset-change) |
| `role` | string | ✅ | `"JUNIOR_DEVELOPER"` or `"SENIOR_MENTOR"` — otherwise `role must be one of: JUNIOR_DEVELOPER, SENIOR_MENTOR` |

```json
{
  "firstName": "Sara",
  "lastName": "Ahmed",
  "email": "sara@example.com",
  "password": "Secret#123",
  "role": "SENIOR_MENTOR"
}
```

> Mentor details (`githubUrl`, `bio`, …) are **not** accepted here — sending them returns `400 property githubUrl should not exist`. They go to [`POST /users/me/mentor-application`](#post-usersmementor-application) after verification.

#### Success response — `200`

```json
{ "message": "An OTP has been sent to sara@example.com. It expires in 10 minutes" }
```

#### Errors

| Status | `message` | Meaning / frontend action |
|---|---|---|
| `400` | array of validation messages | Show per-field errors |
| `409` | `An account with this email already exists` | Offer "Log in" / "Forgot password" |
| `429` | `An OTP was sent recently. Please wait a minute before trying again` | Cooldown active (see [5.2](#52-there-is-no-dedicated-resend-otp-endpoint)) |
| `500` | `Internal server error` | Email failed; cooldown cleared — user may retry immediately |

#### Notes

- Calling this again = **resend** (see [section 5](#5-otp-system--codes-resend-cooldown-attempts)).
- **Editing details and re-submitting within 60 s returns `429`, and the *old* details stay cached.** If the user then verifies, the account is created with the old details. If you allow going back to edit step 2, re-submit only after the cooldown (or tell the user to wait).
- Changing the **email** is a different OTP "slot" — no cooldown applies to the new address.

---

### POST /auth/verify-otp

Step 3 of sign-up. Checks the code, **creates the account**, and **logs the user in** (sets the cookie). For juniors sign-up is complete; mentors continue to step 4.

**Auth:** Public  **Success:** `201`  **Sets cookie:** yes

#### Request body

| Field | Type | Required | Rules |
|---|---|---|---|
| `email` | string | ✅ | Same email used in `/auth/register` |
| `otp` | string | ✅ | Exactly 6 digits — `otp must be a 6 digit code` |

```json
{ "email": "sara@example.com", "otp": "048213" }
```

#### Success response — `201` (+ `Set-Cookie: access_token=…`)

```json
{
  "message": "Email verified. Your account has been created",
  "user": {
    "id": "6f1c2b0e-4a7d-4b8e-9c3a-2d1e5f7a9b10",
    "firstName": "Sara",
    "lastName": "Ahmed",
    "email": "sara@example.com",
    "role": "SENIOR_MENTOR",
    "avatarUrl": null,
    "createdAt": "2026-10-04T10:15:00.000Z",
    "updatedAt": "2026-10-04T10:15:00.000Z"
  }
}
```

#### Errors

| Status | `message` | Meaning / frontend action |
|---|---|---|
| `400` | `otp must be a 6 digit code` (array) | Input validation |
| `400` | `Invalid or expired OTP` | Wrong code, expired, already used, or never requested |
| `400` | `Too many incorrect attempts. Please request a new OTP` | Locked out; enable Resend immediately (must re-send full register body) |
| `409` | `An account with this email already exists` | Someone completed sign-up with this email in the meantime; send user to login |

#### What to do after success

- `user.role === "JUNIOR_DEVELOPER"` → sign-up done, go to the app.
- `user.role === "SENIOR_MENTOR"` → go to step 4, [`POST /users/me/mentor-application`](#post-usersmementor-application) (the user is already logged in via the cookie).
- A welcome email is sent in the background (its failure doesn't affect the response).

> If this endpoint ever fails with `5xx`, the code may already be consumed — ask the user to request a new code.

---

### POST /auth/login

**Auth:** Public  **Success:** `200`  **Sets cookie:** yes

#### Request body

| Field | Type | Required | Rules |
|---|---|---|---|
| `email` | string | ✅ | valid email (normalised) |
| `password` | string | ✅ | non-empty, ≤ 72 chars (strength rules are **not** checked on login) |

```json
{ "email": "sara@example.com", "password": "Secret#123" }
```

#### Success response — `200` (+ `Set-Cookie: access_token=…`)

```json
{
  "message": "Logged in successfully",
  "user": { "id": "…", "firstName": "Sara", "lastName": "Ahmed", "email": "sara@example.com", "role": "SENIOR_MENTOR", "avatarUrl": null, "createdAt": "…", "updatedAt": "…" }
}
```

#### Errors

| Status | `message` | Meaning |
|---|---|---|
| `400` | validation array | Bad email format / empty password |
| `401` | `Invalid email or password` | Unknown email **or** wrong password (deliberately the same) |
| `403` | `Your account has been suspended` | Suspended by an admin |

#### What to do after success

Call [`GET /users/me`](#get-usersme) and route based on it:

| Condition | Route to |
|---|---|
| `role === "SENIOR_MENTOR"` and `mentorProfile === null` | Mentor application (sign-up step 4 — the user left before finishing) |
| `mentorProfile.approvalStatus === "PENDING"` | "Application under review" screen |
| `mentorProfile.approvalStatus === "REJECTED"` | Rejected screen showing `mentorProfile.rejectionReason` |
| Otherwise | The app |

> A sign-up that was never verified does **not** create an account — logging in with it returns `401`. The user must register again.

---

### POST /auth/logout

Clears the `access_token` cookie.

**Auth:** Public (works even if the session already expired)  **Success:** `200`  **Clears cookie:** yes

**Request body:** none

#### Success response — `200`

```json
{ "message": "Logged out successfully" }
```

The response includes `Set-Cookie: access_token=; …; Expires=Thu, 01 Jan 1970 00:00:00 GMT`. Always succeeds; clear client state after it.

---

### POST /auth/forgot-password

Step 1 of password reset. Emails a 6-digit reset code if the account exists.

**Auth:** Public  **Success:** `200`

#### Request body

| Field | Type | Required | Rules |
|---|---|---|---|
| `email` | string | ✅ | valid email (normalised) |

```json
{ "email": "sara@example.com" }
```

#### Success response — `200` (always the same)

```json
{ "message": "If an account exists for this email, a password reset OTP has been sent" }
```

This identical response is returned when:
- the email exists and a code was sent,
- the email **does not exist** (prevents discovering registered emails),
- the **60 s cooldown is active** (no email sent!).

#### Errors

| Status | `message` | Meaning |
|---|---|---|
| `400` | validation array | Bad email format |
| `500` | `Internal server error` | Email failed to send; cooldown cleared — retry allowed immediately |

#### Notes

- **Run a 60 s resend timer on the frontend** — the backend won't warn you (see [5.2](#52-there-is-no-dedicated-resend-otp-endpoint)).
- Always move the user to the "enter code + new password" screen after `200`, regardless of whether the account exists.

---

### POST /auth/reset-password

Step 2 of password reset. **The code and the new password are submitted together in one request** — there is no separate "verify reset code" endpoint.

**Auth:** Public  **Success:** `200`

#### Request body

| Field | Type | Required | Rules |
|---|---|---|---|
| `email` | string | ✅ | Same email used in `forgot-password` |
| `otp` | string | ✅ | Exactly 6 digits |
| `newPassword` | string | ✅ | [password rules](#password-rules-register-reset-change) |

```json
{ "email": "sara@example.com", "otp": "730019", "newPassword": "NewSecret#1" }
```

#### Success response — `200`

```json
{ "message": "Password has been reset. You can now log in" }
```

#### Errors

| Status | `message` | Meaning / frontend action |
|---|---|---|
| `400` | validation array | Bad email / code format / weak password |
| `400` | `Invalid or expired OTP` | Wrong, expired, used, or never requested |
| `400` | `Too many incorrect attempts. Please request a new OTP` | Locked out; call `forgot-password` again (allowed immediately) |

#### Notes

- **UI implication:** if your design has "enter code" and "new password" as separate steps, collect both on the client and send them **together**. You can't validate the code alone first.
- Validation errors (e.g. weak password) do **not** consume an attempt; only a wrong code does.
- The user is **not** logged in afterwards → redirect to login.
- Existing sessions on other devices remain valid until they expire.

---

### PATCH /auth/change-password

Change the password of the logged-in user.

**Auth:** **Logged in** (cookie)  **Success:** `200`

#### Request body

| Field | Type | Required | Rules |
|---|---|---|---|
| `currentPassword` | string | ✅ | non-empty, ≤ 72 chars |
| `newPassword` | string | ✅ | [password rules](#password-rules-register-reset-change) |

```json
{ "currentPassword": "Secret#123", "newPassword": "NewSecret#1" }
```

#### Success response — `200`

```json
{ "message": "Password has been changed" }
```

#### Errors

| Status | `message` | Meaning |
|---|---|---|
| `400` | validation array | Weak new password, etc. |
| `400` | `Current password is incorrect` | |
| `400` | `New password must be different from the current password` | |
| `401` / `403` | [guard errors](#errors-from-the-auth-guard-any-protected-route) | Not logged in / suspended |

The user stays logged in (the cookie is unchanged).

---

## 7. Flows step by step

### 7.1 Sign-up (multi-step form)

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant API as Backend

    U->>FE: Step 1 — choose role
    U->>FE: Step 2 — account details
    FE->>API: POST /auth/register
    API-->>FE: 200 (OTP emailed)
    Note over FE: start 60s resend timer + 10 min expiry timer
    U->>FE: Step 3 — enter OTP
    FE->>API: POST /auth/verify-otp
    API-->>FE: 201 + Set-Cookie (account created, logged in)
    alt JUNIOR_DEVELOPER
        FE->>U: Done → app
    else SENIOR_MENTOR
        U->>FE: Step 4 — mentor details
        FE->>API: POST /users/me/mentor-application (cookie)
        API-->>FE: 201 (approvalStatus PENDING)
        FE->>U: "Application under review"
    end
```

| Step | Call | Keep in client state |
|---|---|---|
| 1 | — | `role` |
| 2 | `POST /auth/register` | full register body (for resend), last-send timestamp |
| 3 | `POST /auth/verify-otp` (resend = repeat step 2 call) | — clear the stored password after success |
| 4 (mentor) | `POST /users/me/mentor-application` | — |

### 7.2 Login / app start

1. On app start: `GET /users/me` → `200` logged in (route by profile) / `401` show login.
2. Login form: `POST /auth/login` → then `GET /users/me` → route (see the table in [login](#what-to-do-after-success-1)).

### 7.3 Forgot password

1. `POST /auth/forgot-password` → always `200` → show "code + new password" form; start 60 s resend timer and 10 min expiry timer.
2. `POST /auth/reset-password` with `email`, `otp`, `newPassword` → `200` → redirect to login.
3. Resend = repeat step 1 (only after your 60 s timer finishes).

### 7.4 Logout

`POST /auth/logout` → clear client state → go to login.

---

## 8. Related user-module endpoints used by the auth flows

Both require the cookie (logged in).

### GET /users/me

**Success:** `200`

```json
{
  "user": {
    "id": "…",
    "firstName": "Sara",
    "lastName": "Ahmed",
    "email": "sara@example.com",
    "role": "SENIOR_MENTOR",
    "avatarUrl": null,
    "createdAt": "…",
    "updatedAt": "…",
    "mentorProfile": {
      "id": "…",
      "githubUrl": "https://github.com/sara",
      "yearsExperience": 6,
      "expertise": ["NestJS", "PostgreSQL"],
      "bio": "Backend engineer",
      "approvalStatus": "PENDING",
      "rejectionReason": null,
      "verifiedAt": null
    }
  }
}
```

- `mentorProfile` is **`null`** for juniors and for mentors who haven't submitted the application yet.
- `approvalStatus`: `"PENDING" | "APPROVED" | "REJECTED"`.

### POST /users/me/mentor-application

Sign-up step 4 (mentors only). **Success:** `201`

| Field | Type | Required | Rules |
|---|---|---|---|
| `githubUrl` | string | ✅ | `https://github.com/<username>` — `githubUrl must be a GitHub profile URL` |
| `yearsExperience` | integer | — | 0–60 |
| `expertise` | string[] | — | ≤ 20 items, each ≤ 50 chars |
| `bio` | string | — | ≤ 1000 chars |

```json
{
  "githubUrl": "https://github.com/sara",
  "yearsExperience": 6,
  "expertise": ["NestJS", "PostgreSQL"],
  "bio": "Backend engineer"
}
```

Response: `{ "message": "Mentor application submitted. It will be reviewed shortly", "user": { …same shape as GET /users/me… } }`

| Status | `message` |
|---|---|
| `403` | `Only mentors can submit a mentor application` |
| `409` | `You have already submitted a mentor application` (edit via `PATCH /users/me` instead) |

---

## 9. Frontend checklist

- [ ] All requests use `credentials: 'include'` / `withCredentials: true`.
- [ ] No `Authorization` header, no token storage.
- [ ] Global `401` handler → logged-out state.
- [ ] App start calls `GET /users/me` to restore the session.
- [ ] After `login` / `verify-otp`, fetch `GET /users/me` and route by role + `mentorProfile`.
- [ ] Error `message` normalised (`string | string[]`).
- [ ] Only documented fields sent (unknown fields → 400).
- [ ] Password rules mirrored in forms.
- [ ] OTP input: 6 digits, sent as string, leading zeros kept.
- [ ] 60 s resend countdown after each successful send (persist timestamp across refresh).
- [ ] 10 min expiry countdown.
- [ ] `429` on register handled; forgot-password resend gated by your own timer.
- [ ] "Too many incorrect attempts" → enable resend immediately.
- [ ] `500` on register / forgot-password → allow immediate retry.
- [ ] Registration body kept in memory (not localStorage) until verified, then cleared.
- [ ] Reset password submits `otp` + `newPassword` together.

---

## 10. Known limitations

Current backend behaviour the frontend has to work around:

| Limitation | Impact |
|---|---|
| No dedicated resend endpoint | Registration resend needs the full original body (including password). |
| `forgot-password` cooldown is silent | Frontend must enforce the 60 s timer itself. |
| `429` has no `Retry-After` / remaining seconds | Frontend computes the remaining time from its own last-send timestamp. |
| No "attempts remaining" in OTP errors | Can only be counted client-side. |
| Wrong vs expired code share one message | Use the client expiry timer to word the hint. |
| No refresh token | User is logged out when the cookie expires (default 24 h). |
| Password change/reset doesn't log out other sessions | Other devices stay logged in until their cookie expires. |

---

## 11. TypeScript types

```ts
export type UserRole = 'JUNIOR_DEVELOPER' | 'SENIOR_MENTOR' | 'ADMIN';
export type SelfRegisterRole = Exclude<UserRole, 'ADMIN'>;
export type MentorApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MentorProfile {
  id: string;
  githubUrl: string;
  yearsExperience: number | null;
  expertise: string[];
  bio: string | null;
  approvalStatus: MentorApprovalStatus;
  rejectionReason: string | null;
  verifiedAt: string | null;
}

export interface UserProfile extends AuthUser {
  mentorProfile: MentorProfile | null;
}

export interface MessageResponse {
  message: string;
}

export interface AuthResponse extends MessageResponse {
  user: AuthUser;
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
}

// Requests
export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: SelfRegisterRole;
}
export interface VerifyOtpRequest { email: string; otp: string }
export interface LoginRequest { email: string; password: string }
export interface ForgotPasswordRequest { email: string }
export interface ResetPasswordRequest { email: string; otp: string; newPassword: string }
export interface ChangePasswordRequest { currentPassword: string; newPassword: string }

// Responses
// POST /auth/register          -> MessageResponse
// POST /auth/verify-otp        -> AuthResponse (+ cookie)
// POST /auth/login             -> AuthResponse (+ cookie)
// POST /auth/logout            -> MessageResponse
// POST /auth/forgot-password   -> MessageResponse
// POST /auth/reset-password    -> MessageResponse
// PATCH /auth/change-password  -> MessageResponse
// GET  /users/me               -> { user: UserProfile }

export const OTP_LENGTH = 6;
export const OTP_TTL_SECONDS = 600;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;
export const OTP_MAX_ATTEMPTS = 5;
```
