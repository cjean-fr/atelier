// Live data from the public HN APIs. Firebase for the list and single stories, Algolia for a whole comment tree.
export interface Story {
  id: number;
  type?: string;
  title: string;
  url?: string;
  by: string;
  score: number;
  time: number;
  descendants?: number;
  text?: string;
  kids?: number[];
}
export interface FbComment {
  id: number;
  by?: string;
  text?: string;
  time: number;
  kids?: number[];
  deleted?: boolean;
  dead?: boolean;
}
export interface Comment {
  id: number;
  author: string | null;
  text: string | null;
  created_at_i: number;
  children: Comment[];
}
export interface ItemTree {
  id: number;
  title: string | null;
  url: string | null;
  author: string;
  points: number | null;
  created_at_i: number;
  text: string | null;
  children: Comment[];
}

const memo = new Map<string, { at: number; value: Promise<unknown> }>();
/** Short in-memory cache so a reload does not hammer the API (and one request shares its calls). */
function cached<T>(
  key: string,
  ttl: number,
  load: () => Promise<T>,
): Promise<T> {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < ttl) return hit.value as Promise<T>;
  const value = load();
  memo.set(key, { at: Date.now(), value });
  value.catch(() => memo.delete(key));
  return value;
}

// At most 16 Firebase calls in flight: a thread can have hundreds of comments.
let active = 0;
const waiting: (() => void)[] = [];
async function slot<T>(run: () => Promise<T>): Promise<T> {
  if (active >= 16) await new Promise<void>((r) => waiting.push(r));
  active++;
  try {
    return await run();
  } finally {
    active--;
    waiting.shift()?.();
  }
}

async function json<T>(url: string): Promise<T> {
  const res = await slot(() => fetch(url));
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return (await res.json()) as T;
}

export type Section = "news" | "newest" | "ask" | "show" | "jobs";
/** The Firebase list behind each section of the front. */
const LISTS: Record<Section, string> = {
  news: "topstories",
  newest: "newstories",
  ask: "askstories",
  show: "showstories",
  jobs: "jobstories",
};
export const listIds = (section: Section) =>
  cached(`list-${section}`, 60_000, () =>
    json<number[]>(
      `https://hacker-news.firebaseio.com/v0/${LISTS[section]}.json`,
    ),
  );

export const getStory = (id: number) =>
  cached(`s${id}`, 60_000, () =>
    json<Story | null>(`https://hacker-news.firebaseio.com/v0/item/${id}.json`),
  );

export const getComment = (id: number) =>
  cached(`c${id}`, 60_000, () =>
    json<FbComment | null>(
      `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
    ),
  );

export const getItem = (id: number) =>
  cached(`i${id}`, 60_000, () =>
    json<ItemTree>(`https://hn.algolia.com/api/v1/items/${id}`),
  );

export function timeAgo(
  seconds: number,
  now = Math.floor(Date.now() / 1000),
): string {
  const d = Math.max(0, now - seconds);
  const unit = (n: number, s: string) => `${n} ${s}${n === 1 ? "" : "s"} ago`;
  if (d < 3600) return unit(Math.max(1, Math.floor(d / 60)), "minute");
  if (d < 86400) return unit(Math.floor(d / 3600), "hour");
  return unit(Math.floor(d / 86400), "day");
}

export const isoDate = (seconds: number): string =>
  new Date(seconds * 1000).toISOString().replace("T", " ").slice(0, 16) +
  " UTC";

export function host(url?: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}
