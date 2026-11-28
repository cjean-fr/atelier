import { host, isoDate, timeAgo, type Story } from "../lib/hn";
import { safeHtml } from "../lib/sanitize";
import { CommentNode } from "./Comments";
import { VoteArrow } from "./Votes";
import { Defer } from "@vincle/flow";

const HN = "https://news.ycombinator.com";

export function ItemBody({
  item,
  now,
  open,
}: {
  item: Story;
  now: number;
  open: ReadonlySet<number>;
}) {
  const h = host(item.url);
  const comments = item.descendants ?? 0;
  return (
    <article class="item">
      <div class="fatitem">
        <span class="votelinks">
          <VoteArrow id={item.id} />
        </span>
        <div class="title">
          <a href={item.url ?? `${HN}/item?id=${item.id}`}>{item.title}</a>
          {h && <span class="sitebit"> ({h})</span>}
        </div>
        <div class="subtext">
          {item.score ?? 0} points by{" "}
          <a href={`${HN}/user?id=${item.by}`}>{item.by}</a>{" "}
          <span title={isoDate(item.time)}>
            <a href={`/item/${item.id}/`}>{timeAgo(item.time, now)}</a>
          </span>{" "}
          | <a href={`${HN}/item?id=${item.id}`}>original</a> |{" "}
          <a href={`/item/${item.id}/`}>
            {comments}&nbsp;comment{comments === 1 ? "" : "s"}
          </a>
        </div>
        {item.text && <div class="toptext">{safeHtml(item.text)}</div>}
      </div>
      <ul class="comments">
        {(item.kids ?? []).map((k) => (
          <Defer
            fallback={
              <li class="comment skeleton">
                <div class="comhead">Loading…</div>
              </li>
            }
          >
            <CommentNode id={k} now={now} story={item.id} open={open} />
          </Defer>
        ))}
      </ul>
    </article>
  );
}
