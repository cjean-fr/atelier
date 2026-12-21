import { describe, expect, it } from "bun:test";

import {
  escapeAttr,
  escapeContent,
  isSafeSrcset,
  isSafeUrl,
  isValidAttrName,
  sanitize,
} from "./escape.js";

describe("escape utilities", () => {
  describe("escapeContent", () => {
    it("should escape for HTML content", () => {
      expect(escapeContent("<b>\"Hello\" & 'World'</b>")).toBe(
        "&lt;b&gt;\"Hello\" &amp; 'World'&lt;/b&gt;",
      );
      expect(escapeContent("Hello 123")).toBe("Hello 123");
    });
  });

  describe("escapeAttr", () => {
    it("should escape for HTML attributes", () => {
      const attr = escapeAttr("\"><script>'");
      expect(attr).toBe("&quot;&gt;&lt;script&gt;'");
      expect(escapeAttr("Hello 123")).toBe("Hello 123");
    });
  });

  describe("isSafeUrl", () => {
    it("should allow safe URLs and data-images", () => {
      expect(isSafeUrl("https://example.com")).toBe(true);
      expect(isSafeUrl("/path")).toBe(true);
      expect(isSafeUrl("data:image/png;base64,abc")).toBe(true);
      expect(isSafeUrl("")).toBe(true);
    });

    it("should block dangerous protocols and bypasses", () => {
      expect(isSafeUrl("javascript:alert(1)")).toBe(false);
      expect(isSafeUrl("  JAVASCRIPT:alert(1)")).toBe(false);
      expect(isSafeUrl("java\0script:alert(1)")).toBe(false);
      expect(isSafeUrl("data:text/html,hack")).toBe(false);
      expect(isSafeUrl("java\tscript:alert(1)")).toBe(false);
      expect(isSafeUrl("java\nscript:alert(1)")).toBe(false);
    });
  });

  describe("isSafeSrcset", () => {
    it("should allow safe image candidate lists", () => {
      expect(isSafeSrcset("image-1x.png 1x, image-2x.png 2x")).toBe(true);
      expect(isSafeSrcset("data:image/png;base64,abc 1x")).toBe(true);
    });

    it("should block dangerous schemes in any candidate", () => {
      expect(
        isSafeSrcset("https://example.com/img.png 1x, javascript:alert(1) 2x"),
      ).toBe(false);
      expect(
        isSafeSrcset(
          "data:image/png;base64,abc 1x, data:text/html,<svg onload=alert(1)> 2x",
        ),
      ).toBe(false);
    });
  });

  describe("sanitize", () => {
    it("should remove all invisible Unicode characters", () => {
      expect(sanitize("a\0b\u0001c\u200Bd")).toBe("abcd");
    });
  });

  describe("isValidAttrName", () => {
    it("should allow standard, framework and special symbols", () => {
      const valid = [
        "class",
        "data-f",
        "@click",
        "[prop]",
        "(evt)",
        "x:y",
        "a.b",
        "_",
        "$",
      ];
      valid.forEach((name) => expect(isValidAttrName(name)).toBe(true));
    });

    it("should block structural separators", () => {
      const invalid = ["a b", "a=", 'a"', "a'", "a<", "a>", "a/"];
      invalid.forEach((name) => expect(isValidAttrName(name)).toBe(false));
    });
  });
});
