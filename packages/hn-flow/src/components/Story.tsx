import { host, isoDate, timeAgo, type Story } from "../lib/hn";
import { VoteArrow } from "./Votes";

const HN = "https://news.ycombinator.com";

export function StoryRow({
  story,
  rank,
  now,
}: {
  story: Story;
  rank: number;
  now: number;
}) {
  const h = host(story.url);
  const job = story.type === "job";
  const comments = story.descendants ?? 0;
  const age = (
    <a href={`/item/${story.id}/`} title={isoDate(story.time)}>
      {timeAgo(story.time, now)}
    </a>
  );
  return (
    <li class="story" value={rank}>
      <span class="rank">{rank}.</span>
      <span class="votelinks">{!job && <VoteArrow id={story.id} />}</span>
      <div class="title">
        <a href={story.url ?? `/item/${story.id}/`}>{story.title}</a>
        {h && <span class="sitebit"> ({h})</span>}
      </div>
      <div class="subtext">
        {job ? (
          age
        ) : (
          <>
            {story.score} points by{" "}
            <a href={`${HN}/user?id=${story.by}`}>{story.by}</a> {age} |{" "}
            <a href={`/item/${story.id}/`}>
              {comments === 0
                ? "discuss"
                : `${comments}\u00a0comment${comments === 1 ? "" : "s"}`}
            </a>
          </>
        )}
      </div>
    </li>
  );
}
