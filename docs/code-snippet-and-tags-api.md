# Code Snippet & Tags API — Frontend Integration Guide

This document provides the complete API specification and frontend integration guide for the **Readonly Tags Module** (`/tags`) and the **Code Snippet Module** (`/code-snippet`).

---

## Table of Contents

1. [Base Configuration & Authentication](#1-base-configuration--authentication)
2. [Shared Enums & TypeScript Interfaces](#2-shared-enums--typescript-interfaces)
3. [Readonly Tags Module (`/tags`)](#3-readonly-tags-module-tags)
   - [`GET /tags` — List & Search Tags](#get-tags--list--search-tags)
4. [Code Snippet Module (`/code-snippet`)](#4-code-snippet-module-code-snippet)
   - [`POST /code-snippet` — Create Code Snippet](#post-code-snippet--create-code-snippet)
   - [`GET /code-snippet/my-snippets` — List Current User's Snippets](#get-code-snippetmy-snippets--list-current-users-snippets)
   - [`DELETE /code-snippet/:id` — Delete Code Snippet](#delete-code-snippetid--delete-code-snippet)
5. [Error Format & Handling](#5-error-format--handling)
6. [Complete Frontend Integration Guide](#6-complete-frontend-integration-guide)
   - [API Client Setup (Fetch & Axios)](#61-api-client-setup-fetch--axios)
   - [End-to-End Flow: Tag Picker + Snippet Submission](#62-end-to-end-flow-tag-picker--snippet-submission)
   - [My Snippets List with Pagination & Deletion](#63-my-snippets-list-with-pagination--deletion)
   - [Common Pitfalls & Best Practices](#64-common-pitfalls--best-practices)

---

## 1. Base Configuration & Authentication

### Base URL
- **Default Local Development URL:** `http://localhost:3000` (configured via `PORT` environment variable)
- **Global Prefix:** None (routes are mounted directly at `/tags` and `/code-snippet`).

### Authentication Mechanism
Authentication uses an **HTTP-only JWT cookie** named `access_token`:
- **Public Endpoints:** `GET /tags` is decorated with `@Public()` and does **not** require authentication.
- **Protected Endpoints:** All `/code-snippet/*` routes are protected by `JwtAuthGuard` and require the `access_token` cookie set during login.
- **CORS & Credentials:** The server enables CORS with `credentials: true`. Your frontend HTTP client **must** include credentials on every request to `/code-snippet`:
  - **Fetch API:** `credentials: 'include'`
  - **Axios:** `withCredentials: true`

### Global Request Validation Rules
The backend uses NestJS `ValidationPipe` globally with the following settings:
- `whitelist: true` & `forbidNonWhitelisted: true`: **Any unrecognized field** in a request body or query string will be rejected immediately with `400 Bad Request` (`"property <field> should not exist"`).
- `transform: true` & `enableImplicitConversion: true`: Query numbers and DTO transforms run automatically before validation.

---

## 2. Shared Enums & TypeScript Interfaces

Copy these types directly into your frontend codebase (e.g., `src/types/code-snippet.ts`):

```ts
export type Language =
  | 'JAVASCRIPT'
  | 'TYPESCRIPT'
  | 'PYTHON'
  | 'JAVA'
  | 'CPP';

export type SnippetStatus =
  | 'DRAFT'
  | 'PENDING_AI'
  | 'AWAITING_MENTOR'
  | 'UNDER_REVIEW'
  | 'COMPLETED'
  | 'REJECTED';

export type TagSource = 'USER' | 'AI';

/** Returned by GET /tags */
export interface TagItem {
  id: string;   // UUID v4
  name: string; // Display name (max 40 chars), e.g. "Async/Await"
  slug: string; // URL-safe slug (max 40 chars), e.g. "async-await"
}

/** Tag attached to a CodeSnippet */
export interface SnippetTagItem extends TagItem {
  source: TagSource; // 'USER' for tags chosen at creation, 'AI' for AI-assigned tags
}

/** CodeSnippet entity returned by POST /code-snippet and GET /code-snippet/my-snippets */
export interface CodeSnippet {
  id: string;                     // UUID v4
  title: string;                  // Max 150 chars
  language: Language;
  code: string;                   // Max 2000 chars (whitespace preserved)
  description: string;            // Max 500 chars
  status: SnippetStatus;          // Initialized to 'PENDING_AI' on creation
  authorId: string;               // UUID v4 of the authenticated author
  assignedMentorId: string | null;
  submittedAt: string | null;     // ISO 8601 timestamp
  claimedAt: string | null;       // ISO 8601 timestamp
  completedAt: string | null;     // ISO 8601 timestamp
  createdAt: string;              // ISO 8601 timestamp
  updatedAt: string;              // ISO 8601 timestamp
  tags: SnippetTagItem[];
}

/** Standard pagination metadata returned by GET /code-snippet/my-snippets */
export interface PaginationMeta {
  total: number;      // Total matching records in database
  page: number;       // Current page (1-indexed)
  limit: number;      // Items per page
  totalPages: number; // Math.ceil(total / limit)
}
```

---

## 3. Readonly Tags Module (`/tags`)

The Readonly Tags module provides fast, Redis-cached (`tags:catalog`, 5-minute TTL, automatic database fallback) access to the system's predefined tag catalog.

### `GET /tags` — List & Search Tags

Fetches the catalog of tags or performs ranked autocomplete searching against tag names and slugs.

- **URL:** `/tags`
- **Method:** `GET`
- **Authentication:** Public (`@Public()` — no cookie required)
- **Success Status Code:** `200 OK`

#### Query Parameters

| Parameter | Type | Required | Default | Constraints | Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `search` | `string` | No | `undefined` | Max `40` chars | Case-insensitive search query. Automatically trimmed, consecutive spaces collapsed to a single space, and lowercased. |
| `limit` | `number` | No | `20` | Integer, `1` – `500` | Maximum number of tags to return. |

#### Search Ranking Behavior
- **When `search` is omitted or empty:** Returns the first `limit` tags ordered alphabetically by `name ASC, id ASC`.
- **When `search` is provided:** Matches against both `name` (lowercased) and `slug` (with spaces converted to `-`) and orders results in three priority tiers before slicing to `limit`:
  1. **Exact Match:** `name === search` or `slug === slugSearch`
  2. **Prefix Match:** `name.startsWith(search)` or `slug.startsWith(slugSearch)`
  3. **Substring Match:** `name.includes(search)` or `slug.includes(slugSearch)`

> **Example:** Searching `?search=java` against `["java", "javascript", "rxjava"]` returns them in the exact order: `java` (exact) -> `javascript` (prefix) -> `rxjava` (substring).

#### Example Requests

```http
GET /tags
GET /tags?limit=50
GET /tags?search=data%20struct&limit=10
```

#### Success Response (`200 OK`)

```json
{
  "data": [
    {
      "id": "c1f04ee2-d720-48b5-9cc2-b7584fcad401",
      "name": "Data Structures",
      "slug": "data-structures"
    },
    {
      "id": "c1f04ee2-d720-48b5-9cc2-b7584fcad402",
      "name": "React",
      "slug": "react"
    }
  ]
}
```

#### Possible Errors

| Status | Cause | Example `message` |
| :---: | :--- | :--- |
| `400` | `limit` outside `1..500` or non-integer | `["limit must not be greater than 500"]` / `["limit must not be less than 1"]` |
| `400` | `search` exceeds 40 characters | `["search must be shorter than or equal to 40 characters"]` |
| `400` | Unknown query parameter passed | `["property foo should not exist"]` |

---

## 4. Code Snippet Module (`/code-snippet`)

All endpoints in this module require a valid `access_token` cookie and operate in the context of the currently authenticated user (`@CurrentUser('id')`).

---

### `POST /code-snippet` — Create Code Snippet

Creates a new code snippet authored by the authenticated user, links up to 5 existing tags with `source: 'USER'`, sets `status` to `'PENDING_AI'`, and sets `submittedAt` to the current server timestamp.

- **URL:** `/code-snippet`
- **Method:** `POST`
- **Authentication:** Required (`access_token` cookie)
- **Content-Type:** `application/json`
- **Success Status Code:** `201 Created`

#### Request Body (`CreateCodeSnippetDto`)

| Field | Type | Required | Transforms Applied | Validation Rules |
| :--- | :--- | :---: | :--- | :--- |
| `title` | `string` | Yes | `.trim()` | Non-empty string, max `150` characters. |
| `language` | `Language` | Yes | `.trim().toUpperCase()` | Must be one of: `'JAVASCRIPT'`, `'TYPESCRIPT'`, `'PYTHON'`, `'JAVA'`, `'CPP'`. (Lowercase like `'typescript'` is accepted and auto-uppercased). |
| `code` | `string` | Yes | *None (indentation preserved)* | Non-empty string, max `2000` characters. |
| `description` | `string` | Yes | `.trim()` | Non-empty string, max `500` characters. |
| `tagIds` | `string[]` | Yes | Trims & lowercases each UUID (also parses JSON string arrays) | Array of valid **UUID v4** strings. Min `0` items (`[]` is valid), max `5` items, all items must be unique (case-insensitive). |

> **Important:** Do **not** send `tags`, `status`, `authorId`, or `submittedAt` in the payload. The global `ValidationPipe` has `forbidNonWhitelisted: true` and will reject any extra fields with `400 Bad Request`.

#### Example Request Body

```json
{
  "title": "Find duplicate values in an array",
  "language": "TYPESCRIPT",
  "code": "export function findDuplicates<T>(items: T[]): T[] {\n  return items.filter((item, index) => items.indexOf(item) !== index);\n}",
  "description": "Looking for feedback on time complexity and idiomatic TypeScript improvements.",
  "tagIds": [
    "c1f04ee2-d720-48b5-9cc2-b7584fcad401",
    "c1f04ee2-d720-48b5-9cc2-b7584fcad402"
  ]
}
```

#### Success Response (`201 Created`)

```json
{
  "message": "Code snippet created successfully",
  "data": {
    "id": "e4d909c2-90d0-4a8e-9b7a-123456789abc",
    "title": "Find duplicate values in an array",
    "language": "TYPESCRIPT",
    "code": "export function findDuplicates<T>(items: T[]): T[] {\n  return items.filter((item, index) => items.indexOf(item) !== index);\n}",
    "description": "Looking for feedback on time complexity and idiomatic TypeScript improvements.",
    "status": "PENDING_AI",
    "authorId": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
    "assignedMentorId": null,
    "submittedAt": "2026-11-24T15:00:00.000Z",
    "claimedAt": null,
    "completedAt": null,
    "createdAt": "2026-11-24T15:00:00.000Z",
    "updatedAt": "2026-11-24T15:00:00.000Z",
    "tags": [
      {
        "id": "c1f04ee2-d720-48b5-9cc2-b7584fcad401",
        "name": "React",
        "slug": "react",
        "source": "USER"
      },
      {
        "id": "c1f04ee2-d720-48b5-9cc2-b7584fcad402",
        "name": "Async/Await",
        "slug": "async-await",
        "source": "USER"
      }
    ]
  }
}
```

#### Possible Errors

| Status | Cause | Example `message` |
| :---: | :--- | :--- |
| `400` | Missing or invalid DTO fields | `["title should not be empty", "language must be one of the following values: JAVASCRIPT, TYPESCRIPT, PYTHON, JAVA, CPP"]` |
| `400` | More than 5 tags or duplicate tag UUIDs | `["tagIds must contain no more than 5 elements"]` / `["All tagIds's elements must be unique"]` |
| `400` | Non-UUID v4 string in `tagIds` | `["each value in tagIds must be a UUID"]` |
| `400` | Valid UUID v4 that does not exist in `Tag` table | `"One or more selected tags are invalid"` |
| `400` | Selected tag was deleted concurrently during creation | `"One or more selected tags no longer exist. Please select tags again"` |
| `401` | Missing, invalid, or expired `access_token` cookie | `"Missing access token"` / `"Invalid or expired access token"` |
| `403` | Authenticated user's account is `SUSPENDED` | `"Your account has been suspended"` |

---

### `GET /code-snippet/my-snippets` — List Current User's Snippets

Returns a paginated list of code snippets authored by the authenticated user, ordered by `createdAt` descending (newest first), including each snippet's flattened `tags` array.

- **URL:** `/code-snippet/my-snippets`
- **Method:** `GET`
- **Authentication:** Required (`access_token` cookie)
- **Success Status Code:** `200 OK`

#### Query Parameters (`GetUserCodeSnippetsQueryDto`)

| Parameter | Type | Required | Default | Constraints | Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `page` | `number` | No | `1` | Integer, `1` – `100000` | 1-indexed page number. |
| `limit` | `number` | No | `10` | Integer, `1` – `100` | Number of snippets per page. |

#### Example Request

```http
GET /code-snippet/my-snippets?page=1&limit=10
```

#### Success Response (`200 OK`)

```json
{
  "data": [
    {
      "id": "e4d909c2-90d0-4a8e-9b7a-123456789abc",
      "title": "Find duplicate values in an array",
      "language": "TYPESCRIPT",
      "code": "export function findDuplicates<T>(items: T[]): T[] {\n  return items.filter((item, index) => items.indexOf(item) !== index);\n}",
      "description": "Looking for feedback on time complexity and idiomatic TypeScript improvements.",
      "status": "PENDING_AI",
      "authorId": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
      "assignedMentorId": null,
      "submittedAt": "2026-11-24T15:00:00.000Z",
      "claimedAt": null,
      "completedAt": null,
      "createdAt": "2026-11-24T15:00:00.000Z",
      "updatedAt": "2026-11-24T15:00:00.000Z",
      "tags": [
        {
          "id": "c1f04ee2-d720-48b5-9cc2-b7584fcad401",
          "name": "React",
          "slug": "react",
          "source": "USER"
        }
      ]
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

> **Note:** When the user has no snippets, `data` is `[]` and `meta` is `{ "total": 0, "page": 1, "limit": 10, "totalPages": 0 }`.

#### Possible Errors

| Status | Cause | Example `message` |
| :---: | :--- | :--- |
| `400` | `page` < 1 or > 100,000, or `limit` < 1 or > 100 | `["page must not be less than 1"]` / `["limit must not be greater than 100"]` |
| `401` | Missing, invalid, or expired `access_token` cookie | `"Missing access token"` / `"Invalid or expired access token"` |
| `403` | Authenticated user's account is `SUSPENDED` | `"Your account has been suspended"` |

---

### `DELETE /code-snippet/:id` — Delete Code Snippet

Deletes a code snippet by ID. Only the author of the snippet is permitted to delete it. Associated `SnippetTag` join records are automatically removed via database cascade.

- **URL:** `/code-snippet/:id`
- **Method:** `DELETE`
- **Authentication:** Required (`access_token` cookie)
- **Success Status Code:** `200 OK`

#### Path Parameters

| Parameter | Type | Required | Description |
| :--- | :--- | :---: | :--- |
| `id` | `string` | Yes | UUID of the code snippet to delete. |

#### Example Request

```http
DELETE /code-snippet/e4d909c2-90d0-4a8e-9b7a-123456789abc
```

#### Success Response (`200 OK`)

```json
{
  "message": "Code snippet deleted successfully"
}
```

#### Possible Errors

| Status | Cause | Example `message` |
| :---: | :--- | :--- |
| `404` | Snippet ID does not exist **or** belongs to a different user | `"Snippet not found or you are not allowed to delete it"` |
| `401` | Missing, invalid, or expired `access_token` cookie | `"Missing access token"` / `"Invalid or expired access token"` |
| `403` | Authenticated user's account is `SUSPENDED` | `"Your account has been suspended"` |

---

## 5. Error Format & Handling

All errors follow NestJS's standard HTTP exception JSON structure:

```ts
export interface ApiErrorResponse {
  message: string | string[]; // string[] for class-validator DTO errors; string for business logic/auth errors
  error: string;              // e.g. "Bad Request", "Unauthorized", "Forbidden", "Not Found"
  statusCode: number;         // e.g. 400, 401, 403, 404
}
```

### Example Validation Error (`400 Bad Request` — `message` is `string[]`)
```json
{
  "message": [
    "title must be shorter than or equal to 150 characters",
    "each value in tagIds must be a UUID"
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

### Example Business / Auth Error (`400` / `401` / `404` — `message` is `string`)
```json
{
  "message": "One or more selected tags are invalid",
  "error": "Bad Request",
  "statusCode": 400
}
```

### Helper to Normalize Error Messages in the Frontend
```ts
export function getApiErrorMessage(errPayload: unknown, fallback = 'Something went wrong'): string {
  if (!errPayload || typeof errPayload !== 'object') return fallback;
  const msg = (errPayload as { message?: unknown }).message;
  if (Array.isArray(msg)) return msg.join(', ');
  if (typeof msg === 'string') return msg;
  return fallback;
}
```

---

## 6. Complete Frontend Integration Guide

### 6.1 API Client Setup (Fetch & Axios)

Because authentication uses HTTP-only cookies (`access_token`), configure your API helper once with credentials enabled:

```ts
// src/lib/api.ts
import type {
  CodeSnippet,
  Language,
  PaginationMeta,
  TagItem,
} from '../types/code-snippet';
import { getApiErrorMessage } from './error';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: 'include', // Required for access_token cookie
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(getApiErrorMessage(body, `Request failed (${response.status})`));
  }

  return body as T;
}

// 1. Fetch or search tags (Public)
export async function fetchTags(params?: {
  search?: string;
  limit?: number;
}): Promise<{ data: TagItem[] }> {
  const searchParams = new URLSearchParams();
  if (params?.search?.trim()) {
    searchParams.set('search', params.search.trim());
  }
  if (params?.limit !== undefined) {
    searchParams.set('limit', String(params.limit));
  }
  const query = searchParams.toString();
  return apiRequest<{ data: TagItem[] }>(`/tags${query ? `?${query}` : ''}`);
}

// 2. Create a code snippet (Authenticated)
export interface CreateCodeSnippetInput {
  title: string;
  language: Language;
  code: string;
  description: string;
  tagIds: string[];
}

export async function createCodeSnippet(
  payload: CreateCodeSnippetInput,
): Promise<{ message: string; data: CodeSnippet }> {
  return apiRequest<{ message: string; data: CodeSnippet }>('/code-snippet', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// 3. Get current user's snippets (Authenticated)
export async function fetchMyCodeSnippets(params?: {
  page?: number;
  limit?: number;
}): Promise<{ data: CodeSnippet[]; meta: PaginationMeta }> {
  const searchParams = new URLSearchParams();
  if (params?.page !== undefined) searchParams.set('page', String(params.page));
  if (params?.limit !== undefined) searchParams.set('limit', String(params.limit));
  const query = searchParams.toString();

  return apiRequest<{ data: CodeSnippet[]; meta: PaginationMeta }>(
    `/code-snippet/my-snippets${query ? `?${query}` : ''}`,
  );
}

// 4. Delete a code snippet (Authenticated)
export async function deleteCodeSnippet(
  snippetId: string,
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(`/code-snippet/${snippetId}`, {
    method: 'DELETE',
  });
}
```

---

### 6.2 End-to-End Flow: Tag Picker + Snippet Submission

The creation flow links the **Readonly Tags Module** and the **Code Snippet Module**:

1. **Load Initial or Searched Tags:**
   - When the user opens the "Submit Code Snippet" form or types in the tag autocomplete input, call `GET /tags?search=<input>&limit=20`.
   - Debounce user typing by ~200–300ms (since `/tags` is served from Redis memory cache, responses are near-instant).
   - Ensure `search` input on the frontend is capped at `maxLength={40}` to match `GetTagsQueryDto`.
2. **Manage Selected Tag State:**
   - Store selected tags as `TagItem[]` (or `string[]` of `tag.id` UUIDs).
   - Enforce the **maximum of 5 tags** in the UI (`selectedTags.length >= 5` disables adding more tags).
   - Prevent selecting duplicate tags.
3. **Validate Form Fields Before Submitting:**
   - `title`: Required after `.trim()`, `<= 150` characters.
   - `language`: Dropdown bound to `'JAVASCRIPT' | 'TYPESCRIPT' | 'PYTHON' | 'JAVA' | 'CPP'`.
   - `code`: Required, `<= 2000` characters (do **not** trim in case indentation at start of snippet matters, though check `code.trim().length > 0` if you want to prevent whitespace-only submissions).
   - `description`: Required after `.trim()`, `<= 500` characters.
   - `tagIds`: Map selected `TagItem` objects to their `id` (`selectedTags.map((t) => t.id)`). Can be empty (`[]`) if the user selects no tags.
4. **Submit via `POST /code-snippet`:**
   - Send `{ title, language, code, description, tagIds }`.
   - On `201 Created`, use `response.data` to update your local state/cache or redirect to the snippet detail / "My Snippets" page.

---

### 6.3 My Snippets List with Pagination & Deletion

1. **Fetching & Paginating:**
   - Call `GET /code-snippet/my-snippets?page=1&limit=10`.
   - Render `response.data` and build pagination controls from `response.meta` (`page`, `totalPages`, `total`).
   - Disable the "Next" button when `meta.page >= meta.totalPages` (or when `meta.totalPages === 0`).
2. **Displaying Tags & Status:**
   - Each snippet includes `tags: Array<{ id, name, slug, source }>`. You can visually distinguish user-selected tags (`source === 'USER'`) from AI-generated tags (`source === 'AI'`).
   - Newly submitted snippets start with `status: 'PENDING_AI'`.
3. **Deleting a Snippet:**
   - Call `DELETE /code-snippet/${snippet.id}`.
   - On `200 OK`, either remove the item optimistically from the current list or refetch `GET /code-snippet/my-snippets`. If the deleted item was the last item on `page > 1`, decrement `page` by 1 before refetching.

---

### 6.4 Common Pitfalls & Best Practices

| Pitfall | Why It Happens | How to Avoid It |
| :--- | :--- | :--- |
| **`400 property tags should not exist`** | Sending `tags: [...]` instead of `tagIds: [...]`. | Always send `tagIds` containing an array of tag **UUID v4** strings (`string[]`). |
| **`400 each value in tagIds must be a UUID`** | Sending tag `name` or `slug` (e.g. `["react"]`) instead of `tag.id`. | Bind your tag picker value to `tag.id`, while displaying `tag.name` in the UI pill. |
| **`400 property <field> should not exist`** | Passing extra UI state fields (e.g. `status`, `authorId`, `isSubmitting`) in the request body or query params. | Only send the exact fields defined in `CreateCodeSnippetDto`, `GetUserCodeSnippetsQueryDto`, and `GetTagsQueryDto`. |
| **`401 Missing access token` on `/code-snippet`** | Browser did not send the `access_token` HTTP-only cookie across origins. | Pass `credentials: 'include'` (Fetch) or `withCredentials: true` (Axios), and ensure the frontend origin is listed in backend `CORS_ORIGINS`. |
| **`400 search must be shorter than or equal to 40 characters`** | User pasted a long string into the tag search box. | Slice or set `maxLength={40}` on the tag search input before calling `GET /tags`. |
