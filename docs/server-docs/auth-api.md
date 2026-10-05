# Auth API: Login and Password Reset

Frontend reference for these endpoints:

| Method | Path                    | Auth   | Success                          | Purpose                                         |
| ------ | ----------------------- | ------ | -------------------------------- | ----------------------------------------------- |
| POST   | `/auth/login`           | Public | `200` + `access_token` cookie    | Log the user in                                 |
| POST   | `/auth/forgot-password` | Public | `200`                            | Email the user a password reset link            |
| POST   | `/auth/reset-password`  | Public | `200`                            | Set a new password using the token from the link |

---

## 1. Before you start

### Base URL

There is no global prefix or version segment. Paths go straight after the API origin:

```
http://localhost:<PORT>/auth/login
```

`PORT` comes from the server's `.env` (defaults to `3000`).

### Requests

- Send JSON with `Content-Type: application/json`.
- **Send only the documented fields.** The server rejects unknown fields with a `400`, for example:
  `"property confirmPassword should not exist"`. Keep UI-only fields like `confirmPassword` or `rememberMe` on the client.
- Emails are trimmed and lowercased by the server, so `"  Ali@Test.com "` is treated as `"ali@test.com"`.

### Cookies, CORS and sessions

Authentication uses an **HttpOnly cookie** named `access_token`. There is no bearer token in the response body.

- **Every API request must include credentials**, including the login request itself. Without this the browser ignores the `Set-Cookie` header and never sends the cookie back.
  - `fetch`: `credentials: 'include'`
  - `axios`: `withCredentials: true`
- JavaScript cannot read the cookie, so do not try to store the token in `localStorage` or state.
- To check whether the user is logged in (on app load, route guards and so on), call `GET /users/me`. A `200` means logged in. A `401` means not logged in.
- To log out, call `POST /auth/logout`. It clears the cookie.
- The session lasts 1 day by default (`JWT_EXPIRES_IN` on the server). There is no refresh token. When it expires, protected endpoints return `401` with `"Invalid or expired access token"`, and you should send the user back to the login page.
- Your frontend origin must be listed in the server's `CORS_ORIGINS` env variable.
- The cookie is `SameSite=Lax`, so the frontend and API must be on the **same site**:
  - Local: different ports on `localhost` work. Don't mix `localhost` and `127.0.0.1`, because the browser treats them as different sites.
  - Production: use subdomains of one domain, such as `app.example.com` and `api.example.com`, over HTTPS. The cookie is marked `Secure` in production.

### Response format

Success bodies are returned as-is, without a `data` wrapper.

Errors use the default NestJS shape:

```json
{
  "message": "Invalid email or password",
  "error": "Unauthorized",
  "statusCode": 401
}
```

**`message` is a string for business errors and an array of strings for validation errors:**

```json
{
  "message": ["email must be an email", "password should not be empty"],
  "error": "Bad Request",
  "statusCode": 400
}
```

Unexpected server errors look like this:

```json
{ "statusCode": 500, "message": "Internal server error" }
```

### Shared TypeScript types

```ts
export type UserRole = 'JUNIOR_DEVELOPER' | 'SENIOR_MENTOR' | 'ADMIN';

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

export interface MessageResponse {
  message: string;
}

export interface LoginResponse extends MessageResponse {
  user: AuthUser;
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
}
```

`createdAt` and `updatedAt` are ISO 8601 strings (`"2026-10-05T09:12:44.123Z"`).

### Example request helper

```ts
const API_URL = 'http://localhost:3000';

export async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  if (!res.ok) throw data as ApiError;
  return data as T;
}

export const isValidationError = (error: ApiError) =>
  Array.isArray(error.message);
```

---

## 2. `POST /auth/login`

Checks the email and password. On success it sets the `access_token` cookie and returns the user.

### Request body

| Field      | Type   | Required | Rules                                                                                   |
| ---------- | ------ | -------- | --------------------------------------------------------------------------------------- |
| `email`    | string | yes      | Valid email address. Trimmed and lowercased.                                            |
| `password` | string | yes      | Not empty, max 72 characters. Password strength rules are **not** checked at login. |

```json
{
  "email": "ali@test.com",
  "password": "Secret#123"
}
```

```ts
const { user } = await post<LoginResponse>('/auth/login', { email, password });
```

### Success: `200 OK`

**Headers**

```
Set-Cookie: access_token=<jwt>; Max-Age=86400; Path=/; Expires=<date>; HttpOnly; SameSite=Lax
```

`Secure` is added in production.

**Body**

```json
{
  "message": "Logged in successfully",
  "user": {
    "id": "8f0d6c1e-3b8a-4c56-9a43-2f1e7b9d0a11",
    "firstName": "Ali",
    "lastName": "Khan",
    "email": "ali@test.com",
    "role": "JUNIOR_DEVELOPER",
    "avatarUrl": null,
    "createdAt": "2026-10-01T10:15:30.000Z",
    "updatedAt": "2026-10-04T08:02:11.000Z"
  }
}
```

The token is never in the body. The browser stores it from the `Set-Cookie` header.

### Errors

| Status | `message`                           | When                                                       | Suggested UI                                   |
| ------ | ----------------------------------- | ---------------------------------------------------------- | ---------------------------------------------- |
| `400`  | `string[]`                          | Validation failed (see examples below)                     | Show the messages next to the form fields      |
| `401`  | `"Invalid email or password"`       | Email not registered **or** wrong password (deliberately identical) | Show the message as-is. Don't guess which field is wrong. |
| `403`  | `"Your account has been suspended"` | Credentials are correct but the account is suspended. No cookie is set. | Show a suspension notice                       |

Validation examples:

```json
{ "message": ["email must be an email", "password should not be empty"], "error": "Bad Request", "statusCode": 400 }
```

```json
{ "message": ["property rememberMe should not exist"], "error": "Bad Request", "statusCode": 400 }
```

The suspended check only runs after the password is verified, so a suspended user who types a wrong password still gets `401`.

---

## 3. `POST /auth/forgot-password`

Starts a password reset. If the email belongs to an account, the server emails a link to the frontend's reset page.

### Request body

| Field   | Type   | Required | Rules                                       |
| ------- | ------ | -------- | ------------------------------------------- |
| `email` | string | yes      | Valid email address. Trimmed and lowercased. |

```json
{ "email": "ali@test.com" }
```

```ts
await post<MessageResponse>('/auth/forgot-password', { email });
```

### Success: `200 OK`

```json
{
  "message": "If an account exists for this email, a password reset link has been sent"
}
```

**The response is identical whether or not the account exists.** This is intentional, so the endpoint can't be used to find out which emails are registered. Never show "no account found". Show a neutral "Check your inbox" screen instead.

### What the user receives

- Subject: **"Reset your Dev Mentor password"**
- A **Reset password** button, plus the raw link as a fallback, pointing to:

  ```
  {FRONTEND_URL}/reset-password?token=<token>
  ```

  `FRONTEND_URL` is a server env variable, for example `http://localhost:3000`.

### Rules the UI should reflect

| Rule                 | Detail                                                                                                                                                       | UI suggestion                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Link lifetime        | **15 minutes**                                                                                                                                               | Tell the user: "The link expires in 15 minutes."                     |
| Single use           | A link works once                                                                                                                                            |                                                                      |
| Latest link wins     | Requesting a new link immediately invalidates the previous one                                                                                              | "Use the most recent email we sent you."                             |
| Resend cooldown      | One email per account every **60 seconds**. Requests inside the cooldown still return `200` but **no email is sent**.                                       | Disable the "Resend" button for 60 seconds after each request        |

### Errors

| Status | `message`                     | When                                                                                                         | Suggested UI                                 |
| ------ | ----------------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------- |
| `400`  | `["email must be an email"]`  | Missing or invalid email                                                                                     | Field error on the email input               |
| `500`  | `"Internal server error"`     | The email could not be delivered (mail server problem). The cooldown is cleared, so the user can retry immediately. | "Something went wrong. Please try again." |

---

## 4. `POST /auth/reset-password`

Sets a new password using the token from the email link. Called from the frontend's `/reset-password` page.

### Request body

| Field         | Type   | Required | Rules                                                                                            |
| ------------- | ------ | -------- | ------------------------------------------------------------------------------------------------ |
| `token`       | string | yes      | The `token` query parameter from the link, sent unchanged. Treat it as opaque: don't validate its format or length. |
| `newPassword` | string | yes      | Must meet the [password rules](#6-password-rules)                                               |

```json
{
  "token": "kH3v9Qe1Zx0b7mYt2LrS8uWc4NdA6pJfGiOqTnVyB5E",
  "newPassword": "NewSecret#1"
}
```

```ts
await post<MessageResponse>('/auth/reset-password', { token, newPassword });
```

Do **not** send `email`, `otp` or `confirmPassword`. They are rejected as unknown fields.

### Success: `200 OK`

```json
{ "message": "Password has been reset. You can now log in" }
```

- The user is **not** logged in automatically and no cookie is set. Redirect to the login page with a success notice.
- The link is now used up. Opening it again and submitting returns `400`.
- Sessions already open on other devices stay logged in until their cookie expires.

### Errors

| Status | `message`                                    | When                                                                                                                       | Suggested UI                                                               |
| ------ | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `400`  | `string[]`                                   | Validation failed: weak or too-long password, missing token, unknown fields                                               | Show the messages next to the password field                              |
| `400`  | `"Invalid or expired password reset link"`   | Token is unknown, older than 15 minutes, already used, or replaced by a newer reset request                               | Show an "expired link" state with a button to `/forgot-password`         |

Both are `400`, so **tell them apart by the type of `message`**: an array means a form error, and a string means a link problem.

```ts
try {
  await post<MessageResponse>('/auth/reset-password', { token, newPassword });
  navigate('/login?reset=success');
} catch (e) {
  const error = e as ApiError;
  if (isValidationError(error)) setFieldErrors(error.message as string[]);
  else if (error.statusCode === 400) setLinkExpired(true);
  else setGenericError(true);
}
```

Validation examples:

```json
{
  "message": [
    "Password must be at least 8 characters and contain an uppercase letter, a lowercase letter, a number and a special character"
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

```json
{ "message": ["Password must be at most 72 characters"], "error": "Bad Request", "statusCode": 400 }
```

```json
{ "message": ["property confirmPassword should not exist"], "error": "Bad Request", "statusCode": 400 }
```

---

## 5. Building the reset flow on the frontend

```mermaid
sequenceDiagram
    actor U as User
    participant FE as Frontend
    participant API as API
    participant M as Email inbox

    U->>FE: Opens /forgot-password, enters email
    FE->>API: POST /auth/forgot-password { email }
    API-->>FE: 200 "If an account exists..."
    FE-->>U: "Check your inbox" (resend disabled for 60s)
    API-)M: Email with {FRONTEND_URL}/reset-password?token=...
    U->>FE: Clicks link, lands on /reset-password?token=...
    FE->>FE: Read token from URL
    U->>FE: Enters new password + confirmation
    FE->>API: POST /auth/reset-password { token, newPassword }
    alt success
        API-->>FE: 200 "Password has been reset..."
        FE-->>U: Redirect to /login with success notice
    else link invalid, used, or expired
        API-->>FE: 400 "Invalid or expired password reset link"
        FE-->>U: "Link expired", button to request a new one
    end
```

### Pages you need

**`/forgot-password`**

1. Email input. Submit to `POST /auth/forgot-password`.
2. On `200`, show a neutral "If an account exists, we've sent a reset link" screen.
3. Offer a "Resend" button, disabled for 60 seconds after each request.

**`/reset-password`**

The path must be exactly `/reset-password` on the app at `FRONTEND_URL`, because the server builds the email link from it.

1. Read the token: `new URLSearchParams(window.location.search).get('token')`.
2. If there is no token, show the "invalid link" state straight away with a link to `/forgot-password`, and don't call the API.
3. Recommended: after reading the token, keep it in component state and remove it from the address bar so it doesn't stay in browser history:
   `window.history.replaceState(null, '', '/reset-password')`.
4. Recommended: stop the token leaking to third parties through the `Referer` header. Add `<meta name="referrer" content="no-referrer">` on this page, or don't load analytics or third-party scripts on it.
5. Form: "New password" and "Confirm password". Check that they match and that the [password rules](#6-password-rules) pass on the client. Send only `token` and `newPassword`.
6. Handle the responses as described in [section 4](#4-post-authreset-password).

There is no endpoint to check a token before submitting. The page can only find out the link is invalid when the form is submitted.

---

## 6. Password rules

Used by `reset-password` (and also by registration and change-password):

- 8 to 72 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character, such as `! @ # $ % ^ & *`

Client-side check that mirrors the server (the server is the source of truth):

```ts
export const PASSWORD_PATTERN =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/;
```

Messages the server returns:

- `"Password must be at least 8 characters and contain an uppercase letter, a lowercase letter, a number and a special character"`
- `"Password must be at most 72 characters"`

---

## 7. Changes from the old OTP reset flow

If you built against the previous version:

| Before                                                        | Now                                                                    |
| ------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `forgot-password` emailed a 6-digit code                      | It emails a link to `/reset-password?token=...`                        |
| `reset-password` body: `{ email, otp, newPassword }`          | Body: `{ token, newPassword }`. Sending `email` or `otp` returns `400`. |
| Code valid for 10 minutes                                     | Link valid for 15 minutes                                              |
| Error `"Invalid or expired OTP"` / `"Too many incorrect attempts..."` | Error `"Invalid or expired password reset link"`                      |
| An "enter the code" screen                                     | Not needed. Remove it.                                                  |

Registration still uses the 6-digit OTP (`POST /auth/verify-otp`). Only password reset changed.

---

## 8. Error message reference

| Endpoint          | Status | `message`                                                                                                          |
| ----------------- | ------ | ------------------------------------------------------------------------------------------------------------------ |
| all               | `400`  | `"property <name> should not exist"` (unknown field sent)                                                          |
| login, forgot     | `400`  | `"email must be an email"`                                                                                         |
| login             | `400`  | `"password should not be empty"`, `"password must be a string"`, `"password must be shorter than or equal to 72 characters"` |
| login             | `401`  | `"Invalid email or password"`                                                                                      |
| login             | `403`  | `"Your account has been suspended"`                                                                                |
| forgot            | `500`  | `"Internal server error"`                                                                                          |
| reset             | `400`  | `"token should not be empty"`, `"token must be a string"`                                                          |
| reset             | `400`  | `"Password must be at least 8 characters and contain an uppercase letter, a lowercase letter, a number and a special character"` |
| reset             | `400`  | `"Password must be at most 72 characters"`                                                                         |
| reset             | `400`  | `"Invalid or expired password reset link"`                                                                         |
| protected routes  | `401`  | `"Missing access token"`, `"Invalid or expired access token"`                                                      |
| protected routes  | `403`  | `"Your account has been suspended"`                                                                                |
