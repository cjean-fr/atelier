// Hacker News, streamed with @vincle/flow: the page shell leaves at once, rows and comments land as they arrive.
import { Replies } from "./components/Comments";
import { Document } from "./components/Document";
import { ItemBody } from "./components/ItemPage";
import { StoryRow } from "./components/Story";
import { getStory, listIds, type Section } from "./lib/hn";
import { Defer } from "@vincle/flow";
import { NativeAdapter } from "@vincle/flow/adapters";
import { serve } from "@vincle/flow/http";

const PAGE = 30;
const now = () => Math.floor(Date.now() / 1000);

async function Row({ id, rank }: { id: number; rank: number }) {
  const story = await getStory(id);
  if (!story || !story.title) return null;
  return <StoryRow story={story} rank={rank} now={now()} />;
}

const RowFallback = ({ rank }: { rank: number }) => (
  <li class="story skeleton" value={rank}>
    <span class="rank">{rank}.</span>
    <span class="votelinks"></span>
    <div class="title">Loading…</div>
  </li>
);

async function Front({ page, section }: { page: number; section: Section }) {
  const ids = (await listIds(section)).slice((page - 1) * PAGE, page * PAGE);
  const start = (page - 1) * PAGE;
  return (
    <>
      <ol class="stories" start={start + 1}>
        {ids.map((id, i) => (
          <Defer fallback={<RowFallback rank={start + i + 1} />}>
            <Row id={id} rank={start + i + 1} />
          </Defer>
        ))}
      </ol>
      <p class="more">
        <a href={`/${section === "news" ? "" : section}?p=${page + 1}`}>More</a>
      </p>
    </>
  );
}

async function ItemContent({
  id,
  open,
}: {
  id: number;
  open: ReadonlySet<number>;
}) {
  // One small call for the story; every comment below streams on its own.
  const story = await getStory(id);
  if (!story) return <p class="meta">Item not found.</p>;
  return (
    <>
      <title>{`${story.title ?? "Item"} | Hacker News`}</title>
      <ItemBody item={story} now={now()} open={open} />
    </>
  );
}

// The shell leaves at once; the story and then its comments stream in.
const ItemPage = ({ id, open }: { id: number; open: ReadonlySet<number> }) => (
  <Document>
    <Defer fallback={<p class="meta">Loading…</p>}>
      <ItemContent id={id} open={open} />
    </Defer>
  </Document>
);

const headers = { "cache-control": "no-store" };

const SECTIONS: Record<string, Section> = {
  "/": "news",
  "/news": "news",
  "/newest": "newest",
  "/ask": "ask",
  "/show": "show",
  "/jobs": "jobs",
};
const TITLES: Record<Section, string> = {
  news: "Hacker News",
  newest: "New Links | Hacker News",
  ask: "Ask | Hacker News",
  show: "Show | Hacker News",
  jobs: "Jobs | Hacker News",
};

export async function handle(req: Request): Promise<Response> {
  const url = new URL(req.url);
  if (url.pathname === "/style.css")
    return new Response(
      Bun.file(new URL("../public/style.css", import.meta.url)),
    );
  if (url.pathname === "/replies.js")
    return new Response(
      Bun.file(new URL("../dist/replies.js", import.meta.url)),
      { headers: { "content-type": "text/javascript" } },
    );
  const rep = /^\/replies\/(\d+)$/.exec(url.pathname);
  if (rep) {
    const id = Number(rep[1]);
    const story = Number(url.searchParams.get("story"));
    return serve(
      req,
      () => <Replies id={id} now={now()} story={story} />,
      NativeAdapter,
      {
        headers,
        // The script fetches this route only: the replies, as events, with the ids of our own
        // (stable, and apart from the page's and from the other comments').
        mode: "partial",
        transport: "sse",
        idPrefix: `t-${story}-c-${id}-`,
      },
    );
  }
  if (url.pathname === "/y18.svg" || url.pathname === "/triangle.svg")
    return new Response(
      Bun.file(new URL(`../public${url.pathname}`, import.meta.url)),
      { headers: { "content-type": "image/svg+xml" } },
    );
  const section = SECTIONS[url.pathname];
  if (section) {
    const page = Math.max(1, Number(url.searchParams.get("p")) || 1);
    return serve(
      req,
      () => (
        <Document title={TITLES[section]} section={section}>
          <Defer fallback={<p class="meta">Loading…</p>}>
            <Front page={page} section={section} />
          </Defer>
        </Document>
      ),
      NativeAdapter,
      { headers },
    );
  }
  const item = /^\/item\/(\d+)\/?$/.exec(url.pathname);
  const id = item
    ? Number(item[1])
    : url.pathname === "/item"
      ? Number(url.searchParams.get("id"))
      : NaN;
  if (Number.isInteger(id) && id > 0) {
    const open = new Set(
      (url.searchParams.get("open") ?? "")
        .split(",")
        .map(Number)
        .filter((n) => Number.isInteger(n) && n > 0)
        .slice(0, 20),
    );
    return serve(req, () => <ItemPage id={id} open={open} />, NativeAdapter, {
      headers,
    });
  }
  return new Response("Not found", { status: 404, headers });
}
