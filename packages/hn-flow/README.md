# hn-flow

Hacker News on [Vincle Flow](https://vincle.cjean.fr). The page shell leaves at once, each story row and each comment streams in as its data arrives. Live data from the public Hacker News APIs (Firebase for the list and single items, no key needed).

- Front page and item pages: `Defer` per row and per comment, `NativeAdapter` (no client framework).
- "N replies" loads in place: the link fetches `/replies/:id`, a route that answers an event stream, and `streamInto` puts it in the page. Without JavaScript, or on any failure, the link navigates to the item page with the thread opened.
- The client is `src/client.js`, 1.2 kB minified.

## Run

```sh
bun install
bun run --cwd packages/hn-flow start   # http://localhost:4322, PORT to change it
bun run test                           # at the repo root, runs every package
```
