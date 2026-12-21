import type { RuleModule } from "../rule.js";

export const noReactImports: RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow React and React-DOM imports.",
    },

    schema: [],
    messages: {
      noReactImport:
        "React imports are not compatible with @cjean-fr/jsx-string.",
    },
  },
  create(context) {
    return {
      ImportDeclaration(node) {
        const source = node.source.value;
        if (source === "react" || source === "react-dom") {
          context.report({
            node,
            messageId: "noReactImport",
          });
        }
      },
    };
  },
};
