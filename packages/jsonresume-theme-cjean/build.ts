import { cp, rm } from "node:fs/promises";

// Replaces tsdown: dual ESM/CJS bundle, bundled @vincle/core, i18n-tiny,
// jittergrid and zod, external Tailwind, copied stylesheet, and a single
// index.d.ts / index.d.cts pair (identical, as tsdown emitted).
const external = ["@tailwindcss/node", "@tailwindcss/oxide", "tailwindcss"];

await rm("dist", { recursive: true, force: true });

// Declarations first, with every dependency external: bundling them makes
// bun build emit their .d.ts trees under dist/_node_modules. The public
// signature only mentions `unknown`, so index.d.ts stands alone and the
// per-file declarations can be dropped.
const dts = await Bun.build({
  entrypoints: ["./src/index.tsx"],
  outdir: "dist",
  target: "node",
  format: "esm",
  minify: true,
  external: ["*"],
  dts: true,
});
if (!dts.success) throw new AggregateError(dts.logs, "dts build failed");
for (const path of ["dist/components", "dist/lib", "dist/schema.d.ts"]) {
  await rm(path, { recursive: true, force: true });
}
await cp("dist/index.d.ts", "dist/index.d.cts");

const esm = await Bun.build({
  entrypoints: ["./src/index.tsx"],
  outdir: "dist",
  target: "node",
  format: "esm",
  minify: true,
  external,
});
if (!esm.success) throw new AggregateError(esm.logs, "esm build failed");

// Bun inlines import.meta.url (and shadows __filename) in CJS output, so
// rewrite it to the real dist file, captured in the banner before Bun's
// module wrappers shadow __filename with the source path.
const cjs = await Bun.build({
  entrypoints: ["./src/index.tsx"],
  outdir: "dist",
  target: "node",
  format: "cjs",
  minify: true,
  external,
  naming: "index.cjs",
  banner: "const __distFilename = __filename;",
  plugins: [
    {
      name: "cjs-import-meta-url",
      setup(build) {
        build.onLoad({ filter: /styles\.ts$/ }, async (args) => {
          const text = await Bun.file(args.path).text();
          return {
            contents: text.replaceAll(
              "import.meta.url",
              'require("node:url").pathToFileURL(__distFilename).href',
            ),
            loader: "ts",
          };
        });
      },
    },
  ],
});
if (!cjs.success) throw new AggregateError(cjs.logs, "cjs build failed");

await cp("src/styles/tailwind.input.css", "dist/tailwind.input.css");
