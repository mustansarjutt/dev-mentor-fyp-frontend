import assert from "node:assert/strict";
import { test } from "node:test";
import {
  characterCount,
  isSnippetLanguage,
  parseSnippetPage,
  validateSnippet,
} from "../src/lib/snippets.ts";
import { highlightCode } from "../src/lib/highlight-code.ts";

const valid = {
  title: "Review this function",
  description: "Can its readability be improved?",
  language: "TYPESCRIPT",
  code: "  const answer = 42;\n\n",
};

test("validation accepts each supported language and rejects unknown languages", () => {
  for (const language of [
    "JAVASCRIPT",
    "TYPESCRIPT",
    "PYTHON",
    "JAVA",
    "CPP",
  ]) {
    assert.equal(isSnippetLanguage(language), true);
    assert.deepEqual(validateSnippet({ ...valid, language }), {});
  }
  for (const language of ["", "javascript", "RUST", "__proto__", null]) {
    assert.equal(isSnippetLanguage(language), false);
  }
  assert.ok(validateSnippet({ ...valid, language: "RUST" }).language);
});

test("required fields reject whitespace-only input", () => {
  const errors = validateSnippet({
    title: " \n",
    description: "\t",
    language: "",
    code: " \n\t",
  });
  assert.deepEqual(Object.keys(errors).sort(), [
    "code",
    "description",
    "language",
    "title",
  ]);
});

test("validation accepts limits and rejects one character beyond each limit", () => {
  const limits = { title: 150, description: 500, code: 2000 };
  for (const [field, limit] of Object.entries(limits)) {
    assert.deepEqual(
      validateSnippet({ ...valid, [field]: "x".repeat(limit) }),
      {},
    );
    assert.ok(
      validateSnippet({ ...valid, [field]: "x".repeat(limit + 1) })[field],
    );
  }
  assert.deepEqual(
    validateSnippet({ ...valid, title: ` ${"x".repeat(150)} ` }),
    {},
  );
});

test("validation preserves source and counts Unicode characters like the backend", () => {
  const input = { ...valid };
  assert.deepEqual(validateSnippet(input), {});
  assert.equal(input.code, "  const answer = 42;\n\n");
  assert.equal(characterCount("a😀"), 2);
  assert.deepEqual(validateSnippet({ ...valid, code: "😀".repeat(2000) }), {});
  assert.ok(validateSnippet({ ...valid, code: "😀".repeat(2001) }).code);
});

test("pagination accepts bounded positive integers and safely defaults invalid input", () => {
  assert.equal(parseSnippetPage("2"), 2);
  assert.equal(parseSnippetPage("100000"), 100000);
  for (const page of [
    undefined,
    ["2", "3"],
    "0",
    "-1",
    "1.5",
    "NaN",
    "Infinity",
    "100001",
    "1e2",
    "01",
  ]) {
    assert.equal(parseSnippetPage(page), 1);
  }
});

test("all five grammars render highlighted code, including concurrent calls", async () => {
  const examples = {
    JAVASCRIPT: "const x = 42;",
    TYPESCRIPT: "const x: number = 42;",
    PYTHON: "def greet():\n    return 'hello'",
    JAVA: "class Example { int x = 42; }",
    CPP: "int main() { return 0; }",
  };
  const results = await Promise.all(
    Object.entries(examples).map(async ([language, code]) => {
      const html = await highlightCode(code, language);
      assert.ok(html, `${language} must highlight successfully`);
      assert.match(html, /class="shiki/);
      assert.match(html, /<span[^>]*style="color:/);
    }),
  );
  assert.equal(results.length, 5);
});

test("highlighting escapes HTML and script-like source instead of making elements", async () => {
  const code = '<script>alert("xss")</script>\n<img src=x onerror=alert(1)>';
  const html = await highlightCode(code, "JAVASCRIPT");
  assert.ok(html);
  assert.doesNotMatch(html, /<script|<img/);
  assert.match(html, /&#x3C;|&lt;/);
});

test("unsupported stored languages fall back to plain code", async () => {
  assert.equal(await highlightCode("<script>test</script>", "UNKNOWN"), null);
});
