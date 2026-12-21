import { describe, expect, test } from "bun:test";

// Rule test harness on top of `bun lint`: Bun has no RuleTester, so each
// case is linted through the real linter (stdin, JSON report) with only
// the rule under test enabled. Default bun lint rules are turned off via
// a rule wildcard for the built-in plugins that would otherwise report
// on the snippets.
const PLUGIN = (await Bun.file(`${import.meta.dir}/index.ts`).exists())
  ? `${import.meta.dir}/index.ts`
  : `${import.meta.dir}/index.js`;

interface InvalidCase {
  code: string;
  errors: Array<{ messageId: string; data?: Record<string, string> }>;
}

function lint(rule: string, code: string) {
  const proc = Bun.spawnSync(
    [
      process.execPath,
      "lint",
      "--no-script",
      "--stdin",
      "--stdin-filename=test.tsx",
      "--plugin",
      PLUGIN,
      "--rule",
      `@cjean-fr/jsx-string/${rule}: error`,
      "--rule",
      "eslint/*: off",
      "--rule",
      "@typescript-eslint/*: off",
      "--rule",
      "bun:test/*: off",
      "--rule",
      "react/*: off",
      "-f",
      "json",
    ],
    { stdin: new TextEncoder().encode(code) },
  );
  const stdout = proc.stdout.toString();
  if (!stdout.trim().startsWith("[")) {
    throw new Error(
      `bun lint failed for ${rule}: ${proc.stderr.toString()}${stdout}`,
    );
  }
  const [result] = JSON.parse(stdout) as Array<{
    messages: Array<{ ruleId: string; message: string; messageId?: string }>;
  }>;
  return (result?.messages ?? []).filter(
    (m) => m.ruleId === `@cjean-fr/jsx-string/${rule}`,
  );
}

export function runRule(
  rule: string,
  cases: { valid: string[]; invalid: InvalidCase[] },
) {
  describe(rule, () => {
    for (const code of cases.valid) {
      test(`valid: ${code}`, () => {
        expect(lint(rule, code)).toEqual([]);
      });
    }
    for (const { code, errors } of cases.invalid) {
      test(`invalid: ${code}`, () => {
        const messages = lint(rule, code);
        expect(messages.map((m) => m.messageId)).toEqual(
          errors.map((e) => e.messageId),
        );
        errors.forEach((error, i) => {
          for (const value of Object.values(error.data ?? {})) {
            expect(messages[i]?.message).toContain(value);
          }
        });
      });
    }
  });
}
