// Local, in-memory API for browser tests. Never connects to the real backend.
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";

const sessions = new Map();
const user = {
  id: "test-user",
  firstName: "Test",
  lastName: "Developer",
  email: "developer@example.test",
  role: "JUNIOR_DEVELOPER",
  avatarUrl: null,
  mentorProfile: null,
  createdAt: "2026-11-01T00:00:00.000Z",
  updatedAt: "2026-11-01T00:00:00.000Z",
};

function snippet(input, index = 0) {
  return {
    id: randomUUID(),
    title: `Saved snippet ${index + 1}`,
    description: "Please review this code.",
    language: "JAVASCRIPT",
    code: "const value = 42;",
    status: "PENDING_AI",
    authorId: user.id,
    assignedMentorId: null,
    submittedAt: user.createdAt,
    claimedAt: null,
    completedAt: null,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    tags: [],
    ...input,
  };
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1:3909");
  const reply = (status, body) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };
  const readBody = async () => {
    let body = "";
    for await (const chunk of req) body += chunk;
    return JSON.parse(body || "{}");
  };

  if (url.pathname === "/health") return reply(200, { ok: true });
  if (url.pathname === "/__test/session" && req.method === "POST") {
    const { token, count = 0, failure = null } = await readBody();
    sessions.set(token, {
      snippets: Array.from({ length: count }, (_, index) => snippet({}, index)),
      failure,
      posts: [],
    });
    return reply(200, { ok: true });
  }
  if (url.pathname === "/__test/state") {
    return reply(200, sessions.get(url.searchParams.get("token")) ?? {});
  }

  const token = req.headers.cookie?.match(
    /(?:^|;\s*)access_token=([^;]+)/,
  )?.[1];
  const session = sessions.get(token);
  if (!session) return reply(401, { statusCode: 401, message: "Unauthorized" });

  if (url.pathname === "/users/me") return reply(200, { user });

  if (url.pathname === "/code-snippet" && req.method === "POST") {
    const input = await readBody();
    session.posts.push(input);
    if (session.failure === "expired")
      return reply(401, { message: "Unauthorized" });
    if (session.failure === "server")
      return reply(500, { message: "Database unavailable" });
    if (session.failure === "validation")
      return reply(400, { message: ["title is already in use"] });
    // Keep the pending state observable for duplicate-submit checks.
    await new Promise((resolve) => setTimeout(resolve, 150));
    const saved = snippet(input);
    delete saved.tagIds;
    session.snippets.unshift(saved);
    return reply(201, {
      message: "Code snippet created successfully",
      data: saved,
    });
  }

  if (url.pathname === "/code-snippet/my-snippets") {
    if (session.failure === "list")
      return reply(500, { message: "Database unavailable" });
    const page = Number(url.searchParams.get("page") ?? 1);
    const limit = Number(url.searchParams.get("limit") ?? 10);
    return reply(200, {
      data: session.snippets.slice((page - 1) * limit, page * limit),
      meta: {
        total: session.snippets.length,
        page,
        limit,
        totalPages: Math.ceil(session.snippets.length / limit),
      },
    });
  }
  reply(404, { message: "Not found" });
});

server.listen(3909, "127.0.0.1");
