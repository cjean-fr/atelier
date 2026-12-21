import { runRule } from "../rule-tester";


runRule("no-refs", {
  valid: ['<input id="field" />', '<div data-ref="not-a-ref" />'],
  invalid: [
    {
      code: "<input ref={inputRef} />",
      errors: [{ messageId: "noRef" }],
    },
    {
      code: '<div ref="legacyStringRef">content</div>',
      errors: [{ messageId: "noRef" }],
    },
  ],
});
