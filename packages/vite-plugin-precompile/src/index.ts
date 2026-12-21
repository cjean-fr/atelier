import { RUNTIME_SOURCE } from "@cjean-fr/precompile-core";
import type { Plugin, ResolvedConfig } from "vite";

import precompileTransform, {
  type PluginConfig,
  type RenderAttr,
} from "./transformer.js";

export type { PluginConfig };

/** @deprecated Use the Vite adapter from @vincle/precompile/vite instead. */
export default function vitePrecompile(config?: PluginConfig): Plugin {
  let rs: string | null = null;
  let renderAttr: RenderAttr | null = null;

  return {
    name: "@cjean-fr/vite-plugin-precompile",
    enforce: "pre",

    configResolved(resolvedConfig: ResolvedConfig) {
      if (config?.runtimeSource) {
        rs = config.runtimeSource;
      } else {
        const src = (resolvedConfig.esbuild as { jsxImportSource?: string })
          ?.jsxImportSource;
        rs = src ? src + "/jsx-runtime" : RUNTIME_SOURCE;
      }
      // Warn on inconsistent esbuild config (non-precompiled JSX using wrong runtime)
      const esb = (resolvedConfig.esbuild as { jsxImportSource?: string })
        ?.jsxImportSource;
      const warn = (this as { warn?: (msg: string) => void }).warn;
      if (!esb) {
        warn?.(
          `esbuild.jsxImportSource is not set — non-precompiled JSX (components) will use ` +
            `Vite's default ("react") while templates use "${rs}". Set esbuild.jsxImportSource.`,
        );
      } else if (
        config?.runtimeSource &&
        config.runtimeSource !== esb + "/jsx-runtime"
      ) {
        warn?.(
          `runtimeSource ("${config.runtimeSource}") and esbuild.jsxImportSource ("${esb}") disagree — mixed runtimes.`,
        );
      }
    },

    async buildStart() {
      if (!config?.secure) return;
      // Secure mode sanitizes static attributes at build time using the
      // runtime's own jsxAttr, so there is no duplicated security logic and no
      // runtime cost. The runtime module is the one the app already depends on.
      const source = rs ?? RUNTIME_SOURCE;
      try {
        const mod = (await import(/* @vite-ignore */ source)) as {
          jsxAttr?: RenderAttr;
        };
        if (typeof mod.jsxAttr === "function") {
          renderAttr = mod.jsxAttr;
        } else {
          this.error(
            `secure mode: "${source}" has no "jsxAttr" export — cannot sanitize static attributes`,
          );
        }
      } catch (err) {
        this.error(`secure mode: failed to load "${source}" (${String(err)})`);
      }
    },

    transform(code: string, id: string) {
      if (!id.endsWith(".tsx") && !id.endsWith(".jsx")) return;
      if (id.includes("node_modules")) return;
      if (!code.includes("<")) return;

      const result = precompileTransform(
        code,
        id,
        { runtimeSource: rs!, secure: config?.secure },
        renderAttr ?? undefined,
      );

      if (!result || result.code === code) return;
      return { code: result.code, map: result.map };
    },
  };
}
