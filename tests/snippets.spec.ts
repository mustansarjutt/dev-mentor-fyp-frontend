import { randomUUID } from "node:crypto";
import {
  test,
  expect,
  type APIRequestContext,
  type BrowserContext,
  type Page,
} from "@playwright/test";

const apiURL = "http://127.0.0.1:3909";

async function session(
  context: BrowserContext,
  request: APIRequestContext,
  options: { count?: number; failure?: string } = {},
) {
  const token = randomUUID();
  await request.post(`${apiURL}/__test/session`, {
    data: { token, ...options },
  });
  await context.addCookies([
    { name: "access_token", value: token, url: "http://127.0.0.1:3008" },
  ]);
  return token;
}

async function fillSnippet(page: Page, code = "  const answer = 42;\n\n") {
  await page.getByLabel("Title", { exact: true }).fill("Review my function");
  await page
    .getByLabel("What would you like reviewed?")
    .fill("Can this be easier to read?");
  await page.getByRole("textbox", { name: "Code", exact: true }).fill(code);
}

test("posts raw code once, displays safe highlighted source, and survives a refresh", async ({
  page,
  context,
  request,
}) => {
  const token = await session(context, request);
  await page.goto("/dashboard/snippet");
  await expect(page.getByText("Your first snippet starts here")).toBeVisible();
  await page.getByRole("link", { name: "Post a snippet" }).click();
  const code =
    '  const html = "<script>alert(1)</script><img src=x onerror=alert(1)>";\n\n';
  await fillSnippet(page, code);
  await page.locator("form").evaluate((element) => {
    const form = element as HTMLFormElement;
    form.requestSubmit();
    form.requestSubmit();
  });
  await expect(page).toHaveURL(/\/dashboard\/snippet$/);
  await expect(
    page.getByRole("heading", { name: "Review my function" }),
  ).toBeVisible();
  await expect(
    page.getByText("Pending AI review", { exact: true }),
  ).toBeVisible();
  await page.getByText("View code", { exact: false }).click();
  const region = page.getByRole("region", {
    name: "Code for Review my function",
  });
  await expect(region.locator("code")).toHaveText(code);
  await expect(region.locator("span[style]").first()).toBeVisible();
  await expect(region.locator("script, img")).toHaveCount(0);
  const state = await (
    await request.get(`${apiURL}/__test/state?token=${token}`)
  ).json();
  expect(state.posts).toHaveLength(1);
  expect(state.posts[0]).toEqual({
    title: "Review my function",
    description: "Can this be easier to read?",
    language: "JAVASCRIPT",
    code,
    tagIds: [],
  });
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Review my function" }),
  ).toBeVisible();
});

test("validates required fields and oversized pastes without losing source", async ({
  page,
  context,
  request,
}) => {
  const token = await session(context, request);
  await page.goto("/dashboard/snippet/new");
  await page.getByRole("button", { name: "Post snippet", exact: true }).click();
  await expect(page.getByText("Enter a title for your snippet.")).toBeVisible();
  await expect(page.getByText("Write or paste some code.")).toBeVisible();
  await expect(page.getByLabel("Title", { exact: true })).toBeFocused();
  await fillSnippet(page, "x".repeat(2001));
  await page.getByRole("button", { name: "Post snippet", exact: true }).click();
  await expect(
    page.getByText("Code can be up to 2,000 characters."),
  ).toBeVisible();
  await expect(
    page.getByRole("textbox", { name: "Code", exact: true }),
  ).toBeFocused();
  await expect(
    page.getByRole("textbox", { name: "Code", exact: true }),
  ).toHaveText("x".repeat(2001));
  const state = await (
    await request.get(`${apiURL}/__test/state?token=${token}`)
  ).json();
  expect(state.posts).toHaveLength(0);
});

test("switches languages without resetting source or undo history and keeps Tab navigation", async ({
  page,
  context,
  request,
}) => {
  await session(context, request);
  await page.goto("/dashboard/snippet/new");
  const editor = page.getByRole("textbox", { name: "Code", exact: true });
  await editor.fill("const value = 1;");
  await editor.press("End");
  await editor.press("a");
  for (const language of ["PYTHON", "JAVA", "CPP", "TYPESCRIPT"]) {
    await page.getByLabel("Language", { exact: true }).selectOption(language);
  }
  await expect(editor).toHaveText("const value = 1;a");
  await editor.focus();
  await editor.press("ControlOrMeta+z");
  await expect(editor).not.toHaveText("const value = 1;a");
  await editor.press(
    process.platform === "darwin" ? "Meta+Shift+z" : "Control+y",
  );
  await expect(editor).toHaveText("const value = 1;a");
  await editor.press("Tab");
  await expect(
    page.getByRole("button", { name: "Post snippet", exact: true }),
  ).toBeFocused();
});

test("paginates saved snippets and handles invalid and out-of-range page values", async ({
  page,
  context,
  request,
}) => {
  await session(context, request, { count: 12 });
  await page.goto("/dashboard/snippet");
  await expect(page.locator("article")).toHaveCount(10);
  await page.getByRole("link", { name: "Next", exact: true }).click();
  await expect(page.locator("article")).toHaveCount(2);
  await expect(page.getByText("Page 2 of 2")).toBeVisible();
  await page.goto("/dashboard/snippet?page=100");
  await expect(page).toHaveURL(/page=2$/);
  await page.goto("/dashboard/snippet?page=invalid");
  await expect(page.getByText("Page 1 of 2")).toBeVisible();
});

for (const failure of ["server", "expired", "validation"]) {
  test(`preserves form contents after a ${failure} submission error`, async ({
    page,
    context,
    request,
  }) => {
    await session(context, request, { failure });
    await page.goto("/dashboard/snippet/new");
    await fillSnippet(page);
    await page
      .getByRole("button", { name: "Post snippet", exact: true })
      .click();
    if (failure === "expired") {
      await expect(page.locator("form").getByRole("alert")).toContainText(
        "Your session has expired",
      );
      await expect(
        page.getByRole("link", { name: "Log in again", exact: true }),
      ).toBeVisible();
    } else if (failure === "validation") {
      await expect(page.getByText("Title is already in use")).toBeVisible();
      await expect(page.getByLabel("Title", { exact: true })).toBeFocused();
    } else {
      await expect(page.locator("form").getByRole("alert")).toContainText(
        "Something went wrong",
      );
    }
    await expect(page.getByLabel("Title", { exact: true })).toHaveValue(
      "Review my function",
    );
    await expect(
      page.getByRole("textbox", { name: "Code", exact: true }),
    ).toHaveText("  const answer = 42;\n\n");
    await expect(
      page.getByRole("button", { name: "Post snippet", exact: true }),
    ).toBeEnabled();
  });
}

test("shows copy success and failure feedback", async ({
  page,
  context,
  request,
}) => {
  await session(context, request);
  await page.goto("/dashboard/snippet/new");
  await fillSnippet(page);
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async () => {} },
    }),
  );
  await page.getByRole("button", { name: "Copy code" }).click();
  await expect(page.getByText("Copied!", { exact: true })).toBeVisible();
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async () => {
          throw new Error("Denied");
        },
      },
    }),
  );
  await page.getByRole("button", { name: "Copy code" }).click();
  await expect(
    page.getByText("Couldn't copy. Select the code and copy it manually."),
  ).toBeVisible();
});

test("fits long code on mobile without widening the page", async ({
  page,
  context,
  request,
}) => {
  await session(context, request);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dashboard/snippet/new");
  await fillSnippet(page, "x".repeat(1000));
  await page.screenshot({
    path: test.info().outputPath("snippet-form-mobile.png"),
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Post snippet", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard\/snippet$/);
  await page.getByText("View code", { exact: false }).click();
  const region = page.getByRole("region", {
    name: "Code for Review my function",
  });
  expect(
    await region.evaluate(
      (element) => element.scrollWidth > element.clientWidth,
    ),
  ).toBe(true);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: test.info().outputPath("snippet-viewer-mobile.png"),
    fullPage: true,
  });
});

test("keeps highlighters out of the workspace bundle and loads editor parsers on demand", async ({
  page,
  context,
  request,
}) => {
  await session(context, request, { count: 1 });
  const scripts: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script")
      scripts.push(response.text().catch(() => ""));
  });
  const scriptSource = async () => (await Promise.all(scripts)).join("\n");
  await page.goto("/dashboard/snippet");
  await expect(page.locator("article")).toHaveCount(1);
  expect(await scriptSource()).not.toContain("Calls to EditorView.update");
  expect(await scriptSource()).not.toContain("ShikiError");

  await page.getByRole("link", { name: "Post a snippet" }).click();
  const editor = page.getByRole("textbox", { name: "Code", exact: true });
  await expect(editor).toHaveAttribute("data-language", "javascript");
  expect(await scriptSource()).toContain("Calls to EditorView.update");
  for (const name of ["python", "java", "cpp"]) {
    expect(await scriptSource()).not.toContain(`name:"${name}"`);
  }
  await fillSnippet(
    page,
    "function greet(name) {\n  return `Hello, ${name}!`;\n}\n",
  );
  await page.screenshot({
    path: test.info().outputPath("snippet-form-desktop.png"),
    fullPage: true,
  });
  await page.getByLabel("Language", { exact: true }).selectOption("PYTHON");
  await expect(editor).toHaveAttribute("data-language", "python");
  expect(await scriptSource()).toContain('name:"python"');
  expect(await scriptSource()).not.toContain('name:"java"');
  expect(await scriptSource()).not.toContain('name:"cpp"');
  expect(await scriptSource()).not.toContain("ShikiError");
});

test("requires authentication and exposes list failures through the dashboard boundary", async ({
  page,
  context,
  request,
}) => {
  await page.goto("/dashboard/snippet/new");
  await expect(page).toHaveURL(/\/login$/);
  await session(context, request, { failure: "list" });
  await page.goto("/dashboard/snippet");
  await expect(
    page.getByRole("heading", { name: "We couldn't load your dashboard" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
});
