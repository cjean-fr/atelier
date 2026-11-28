// HN comments are HTML written by strangers. Rebuild them from an allowlist: p, i, pre, code, a[href=http(s)].
import { raw } from "@vincle/core";

const TAG = /<(\/?)([a-zA-Z0-9]+)((?:\s+[^<>]*?)?)\s*(\/?)>/g;

export function safeHtml(input: string | null | undefined) {
  if (!input) return raw("");
  let out = "";
  let last = 0;
  const open: string[] = [];
  for (const m of input.matchAll(TAG)) {
    out += input.slice(last, m.index).replaceAll("<", "&lt;");
    last = m.index + m[0].length;
    const [, close, nameRaw = "", attrs = ""] = m;
    const name = nameRaw.toLowerCase();
    if (name === "p" && !close) out += "<p>";
    else if ((name === "i" || name === "pre" || name === "code") && !close) {
      out += `<${name}>`;
      open.push(name);
    } else if ((name === "i" || name === "pre" || name === "code") && close) {
      const at = open.lastIndexOf(name);
      if (at >= 0) {
        while (open.length > at) out += `</${open.pop()}>`;
      }
    } else if (name === "a" && !close) {
      const href = /href\s*=\s*"([^"]*)"/i.exec(attrs)?.[1] ?? "";
      if (/^https?:\/\//i.test(href) && !/["<>]/.test(href)) {
        out += `<a href="${href}" rel="nofollow noopener">`;
        open.push("a");
      }
    } else if (name === "a" && close) {
      const at = open.lastIndexOf("a");
      if (at >= 0) {
        while (open.length > at) out += `</${open.pop()}>`;
      }
    }
  }
  out += input.slice(last).replaceAll("<", "&lt;");
  while (open.length) out += `</${open.pop()}>`;
  return raw(out);
}
