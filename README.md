# Christophe Jean - Atelier

Personal monorepo of high-performance, type-safe tools built around JSX-to-HTML rendering.

## Packages

The former `jsx-string` stack (`@cjean-fr/jsx-string`, its ESLint plugin, `jsx-vite`, and the precompile packages) has been removed; it was deprecated in favor of [Vincle](https://github.com/cjean-fr/vincle).

| Package                                                       | Description                                                             |
| :------------------------------------------------------------ | :---------------------------------------------------------------------- |
| [`@cjean-fr/i18n-tiny`](./packages/i18n-tiny)                 | Zero-dependency, type-safe minimalist i18n.                             |
| [`@cjean-fr/jittergrid`](./packages/jittergrid)               | Seeded jittered-grid triangulation as SVG data URI or raw tile data.    |
| [`jsonresume-theme-cjean`](./packages/jsonresume-theme-cjean) | Clean, print-optimized JSON Resume theme (Tailwind + TypeScript + JSX). |

### Symfony

| Package                                                     | Description                                           |
| :---------------------------------------------------------- | :---------------------------------------------------- |
| [`cjean/static-site-bundle`](./packages/static-site-bundle) | Provider-driven static site generation for Symfony 8. |

## Development

Managed with **Bun workspaces** and **Turbo**.

```bash
bun install
bun run build    # Build all packages
bun run test     # Run all tests (unit + fuzz/property-based)
bun run check    # Type-check everything
```

The Symfony bundle requires PHP >= 8.4.1 and Composer. Install its dependencies
with `composer install --working-dir=packages/static-site-bundle` before running
the monorepo checks and tests. It is a Composer package; its private
`package.json` only connects those commands to Turbo.

## License

MIT © Christophe Jean
