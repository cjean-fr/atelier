import { runRule } from "../rule-tester";


runRule("no-javascript-urls", {
  valid: [
    '<a href="/home">Home</a>',
    '<a href="https://example.com">Example</a>',
  ],
  invalid: [
    {
      code: '<a href="javascript:alert(1)">Click me</a>',
      errors: [{ messageId: "noJavascriptUrl" }],
    },
    {
      code: '<a href="JAVASCRIPT:void(0)">Click me</a>',
      errors: [{ messageId: "noJavascriptUrl" }],
    },
  ],
});
