// The grey upvote triangle of Hacker News. Voting needs an account, so it opens the item on the real site.
export function VoteArrow({ id }: { id: number }) {
  return (
    <a
      class="votearrow"
      href={`https://news.ycombinator.com/item?id=${id}`}
      title="upvote on Hacker News"
      aria-label="upvote on Hacker News"
    ></a>
  );
}
