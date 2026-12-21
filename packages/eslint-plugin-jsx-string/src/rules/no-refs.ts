import type { RuleModule } from "../rule.js";

export const noRefs: RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow React refs usage.",
    },

    schema: [],
    messages: {
      noRef:
        "Refs are not compatible with @cjean-fr/jsx-string as there is no DOM access.",
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name.type === "JSXIdentifier" && node.name.name === "ref") {
          context.report({
            node,
            messageId: "noRef",
          });
        }
      },
    };
  },
};
