import { runRule } from "../rule-tester";


runRule("no-react-imports", {
  valid: [
    'import { renderToString } from "@cjean-fr/jsx-string";',
    'import fs from "fs";',
  ],
  invalid: [
    {
      code: 'import React from "react";',
      errors: [{ messageId: "noReactImport" }],
    },
    {
      code: 'import { useState } from "react";',
      errors: [{ messageId: "noReactImport" }],
    },
    {
      code: 'import ReactDOM from "react-dom";',
      errors: [{ messageId: "noReactImport" }],
    },
  ],
});
