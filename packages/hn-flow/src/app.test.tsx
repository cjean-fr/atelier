import { handle } from "./app";
import { afterAll, beforeAll, describe, expect, test } from "bun:test";

// A tiny fake of the Firebase API: one story, a comment with two replies.
const items: Record<number, object> = {
  1: {
    id: 1,
    title: "A story",
    by: "pg",
    score: 10,
    time: 1,
    descendants: 3,
    url: "https://example.com/a",
    kids: [10],
  },
  10: {
    id: 10,
    by: "ann",
    time: 1,
    text: "Top <b>comment</b>",
    kids: [11, 12],
  },
  11: { id: 11, by: "bob", time: 2, text: "First line<p>Second paragraph" },
  12: {
    id: 12,
    by: "cy",
    time: 3,
    text: "A reply with a tag-like word: &lt;/template&gt;",
  },
};
const realFetch = globalThis.fetch;

beforeAll(() => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (/\/(top|new|ask|show|job)stories\.json$/.test(url))
      return Response.json([1]);
    const id = /item\/(\d+)\.json$/.exec(url)?.[1];
    if (id) return Response.json(items[Number(id)] ?? null);
    throw new Error(`unexpected fetch: ${url}`);
  }) as typeof fetch;
});
afterAll(() => {
  globalThis.fetch = realFetch;
});

const get = (path: string, headers?: Record<string, string>) =>
  handle(new Request(`http://hn.test${path}`, { headers }));

describe("sections", () => {
  for (const path of ["/newest", "/ask", "/show", "/jobs"]) {
    test(`${path} lists its stories and marks itself in the nav`, async () => {
      const html = await (await get(path)).text();
      expect(html).toContain("A story");
      expect(html).toContain('class="topsel" href="' + path + '"');
    });
  }
});

describe("front page", () => {
  test("streams a full document with the story row", async () => {
    const res = await get("/");
    expect(res.headers.get("content-type")).toContain("text/html");
    const html = await res.text();
    expect(html).toContain("A story");
    expect(html.trimEnd().endsWith("</html>")).toBe(true);
  });
});

describe("replies", () => {
  test("the route answers an event stream with every reply and no document", async () => {
    const res = await get("/replies/10?story=1");
    expect(res.headers.get("content-type")).toContain("text/event-stream");
    const body = await res.text();
    expect(body).not.toContain("MutationObserver");
    expect(body).toContain("bob");
    expect(body).toContain("Second paragraph");
    expect(body).toContain("cy");
  });
});

test("the fragment ids of a reply piece come from the thread and the comment", async () => {
  const ids = async (path: string) =>
    [...(await (await get(path)).text()).matchAll(/name="([^"]+)"/g)].map(
      (m) => m[1]!,
    );
  const a = await ids("/replies/10?story=1");
  expect(a.length).toBeGreaterThan(0);
  expect(a.every((id) => id.startsWith("t-1-c-10-"))).toBe(true);
  expect(await ids("/replies/10?story=1")).toEqual(a);
  const other = await ids("/replies/11?story=1");
  expect(other.some((id) => a.includes(id))).toBe(false);
});

test("unknown paths are 404", async () => {
  expect((await get("/nope")).status).toBe(404);
});
