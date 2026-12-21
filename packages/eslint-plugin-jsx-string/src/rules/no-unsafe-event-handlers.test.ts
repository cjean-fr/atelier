import { runRule } from "../rule-tester";


runRule("no-unsafe-event-handlers", {
  valid: [
    '<button class="btn">Click me</button>',
    '<div data-onclick="none"></div>',
  ],
  invalid: [
    {
      code: "<button onClick={() => {}}>Click me</button>",
      errors: [{ messageId: "unsafeHandler" }],
    },
    {
      code: '<div onMouseOver="alert(1)"></div>',
      errors: [{ messageId: "unsafeHandler" }],
    },
  ],
});
