import { runRule } from "../rule-tester";


runRule("no-context", {
  valid: [
    "const Foo = createSomethingElse();",
    "const Foo = React.createSomethingElse();",
    "const ToastProvider = {}; <ToastProvider.Provider />;",
  ],
  invalid: [
    {
      code: "const Foo = createContext(); <Foo.Provider />;",
      errors: [{ messageId: "noContext" }, { messageId: "noContext" }],
    },
    {
      code: "const Foo = React.createContext(); <Foo.Provider />;",
      errors: [{ messageId: "noContext" }, { messageId: "noContext" }],
    },
    {
      code: "createContext();",
      errors: [{ messageId: "noContext" }],
    },
    {
      code: "React.createContext();",
      errors: [{ messageId: "noContext" }],
    },
  ],
});
