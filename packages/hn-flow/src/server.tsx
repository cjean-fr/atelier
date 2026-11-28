import { handle } from "./app";

const server = Bun.serve({
  port: Number(process.env["PORT"] ?? 4322),
  fetch: handle,
});
console.log(`Hacker News with Vincle Flow: http://localhost:${server.port}/`);
