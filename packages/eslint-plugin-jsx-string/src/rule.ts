// Minimal local rule types, so the plugin needs no @typescript-eslint/utils
// at runtime or in dev. Rules are plain ESLint rule modules; bun lint and
// ESLint both load them as-is.
export interface RuleContext {
  report(descriptor: {
    node: unknown;
    messageId: string;
    data?: Record<string, string>;
  }): void;
}

export interface RuleModule {
  meta: {
    type: "problem" | "suggestion" | "layout";
    docs: { description: string };
    schema: [];
    messages: Record<string, string>;
  };
  // Visitor keys are AST node types; nodes are intentionally untyped here,
  // each rule narrows on `node.type` itself.
  create(context: RuleContext): Record<string, (node: any) => void>;
}
