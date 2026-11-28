import { getComment, timeAgo } from "../lib/hn";
import { safeHtml } from "../lib/sanitize";
import { VoteArrow } from "./Votes";
import { Defer } from "@vincle/flow";

const Pending = () => (
  <li class="comment skeleton">
    <div class="comhead">Loading…</div>
  </li>
);

interface Props {
  id: number;
  now: number;
  /** Story id, for the "N replies" links. */
  story: number;
  /** Comment ids whose whole subtree is expanded (from `?open=`). */
  open: ReadonlySet<number>;
  /** True inside an expanded subtree: every reply is fetched and streamed. */
  expanded?: boolean;
}

function openHref(
  story: number,
  open: ReadonlySet<number>,
  id: number,
): string {
  return `/item/${story}?open=${[...open, id].join(",")}#c${id}`;
}

/**
 * One comment per Defer, fetched on its own. Top-level comments arrive with their replies collapsed to a
 * "N replies" link; following it re-renders the page with that comment's subtree streamed, reply by reply.
 */
export async function CommentNode({
  id,
  now,
  story,
  open,
  expanded = false,
}: Props) {
  const c = await getComment(id);
  if (!c || c.deleted || c.dead || !c.text) return null;
  const kids = c.kids ?? [];
  const stream = expanded || open.has(c.id);
  const label = `${kids.length} ${kids.length === 1 ? "reply" : "replies"}`;
  return (
    <li class="comment" id={`c${c.id}`}>
      <span class="votelinks">
        <VoteArrow id={c.id} />
      </span>
      <details open>
        <summary>
          <span class="by">{c.by ?? "[deleted]"}</span> {timeAgo(c.time, now)}
        </summary>
        <div class="text commtext">{safeHtml(c.text)}</div>
        {kids.length > 0 && !stream && (
          <p class="more-replies">
            <a
              href={openHref(story, open, c.id)}
              data-replies={`/replies/${c.id}?story=${story}`}
            >
              {label}
            </a>
          </p>
        )}
        {kids.length > 0 && stream && (
          <ul class="replies">
            {kids.map((k) => (
              <Defer fallback={<Pending />}>
                <CommentNode
                  id={k}
                  now={now}
                  story={story}
                  open={open}
                  expanded
                />
              </Defer>
            ))}
          </ul>
        )}
      </details>
    </li>
  );
}

/** The replies of one comment, for the in-place click (htmx + its sse extension). */
export async function Replies({
  id,
  now,
  story,
}: {
  id: number;
  now: number;
  story: number;
}) {
  const c = await getComment(id);
  const kids = c?.kids ?? [];
  return (
    <ul class="replies">
      {kids.map((k) => (
        <Defer fallback={<Pending />}>
          <CommentNode
            id={k}
            now={now}
            story={story}
            open={new Set()}
            expanded
          />
        </Defer>
      ))}
    </ul>
  );
}
