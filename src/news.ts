export type Story = { title: string; description: string; url: string; time: number };

async function get(url: string) {
  const response = await fetch(url, {
    headers: { "User-Agent": "ai-daily/0.1" },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error(`${new URL(url).host} returned HTTP ${response.status}`);
  return response;
}

async function hackerNews(since: number, topic: string): Promise<Story[]> {
  const response = await get(
    `https://hn.algolia.com/api/v1/search?tags=story&query=${encodeURIComponent(topic)}&numericFilters=created_at_i>=${Math.floor(since / 1000)}&hitsPerPage=30`
  );
  const { hits } = await response.json();
  return hits.map((item: {
    title: string; url: string; story_text: string; objectID: string; created_at_i: number;
  }) => ({
    title: item.title,
    description: item.story_text || "",
    url: item.url || `https://news.ycombinator.com/item?id=${item.objectID}`,
    time: item.created_at_i * 1000,
  }));
}

async function dev(tag: string): Promise<Story[]> {
  const response = await get(`https://dev.to/api/articles?tag=${tag}&top=1&per_page=30`);
  const articles = await response.json();
  return articles.map((item: Omit<Story, "time"> & { published_at: string }) => ({
    title: item.title,
    description: item.description || "",
    url: item.url,
    time: Date.parse(item.published_at),
  }));
}

async function talks(): Promise<Story[]> {
  const feed = await get("https://www.youtube.com/feeds/videos.xml?channel_id=UCLKPca3kwwd-B59HNr-_lvA");
  const xml = await feed.text();
  const videos: Story[] = [];
  for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const id = entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1];
    if (!id) continue;
    const field = (name: string) => (entry.split(`<${name}>`)[1]?.split(`</${name}>`)[0] ?? "")
      .replaceAll("&quot;", '"').replaceAll("&apos;", "'").replaceAll("&#39;", "'")
      .replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
    videos.push({
      title: field("title"),
      description: "AI Engineer talk: " + field("media:description"),
      url: `https://www.youtube.com/watch?v=${id}`,
      time: Date.parse(field("published")),
    });
  }
  return videos;
}

const topics = ["coding agent", "swarm", "poteto", "parallel agents", "Claude Code", "Codex", "MCP", "LLM", "context engineering"];
const practical = /\b(swarms?|multi[- ]agent|poteto|pstack|worktrees?|orchestrat\w+|harness\w*|evals?|tracing|debug\w*|workflow\w*|skills?|tool calling|context engineering|Show HN)\b/i;

export async function collect(now = Date.now()) {
  const since = now - 86_400_000;
  const feeds = await Promise.allSettled([
    talks(),
    ...topics.map(topic => hackerNews(since, topic)),
    ...["aiagents", "llm", "aicoding"].map(dev),
  ]);
  const score = (story: Story) => Number(practical.test(story.title + " " + story.description));
  const stories = new Map<string, Story>();
  const failures = new Set<string>();
  for (const feed of feeds) {
    if (feed.status === "rejected") {
      failures.add(feed.reason.message);
      continue;
    }
    let count = 0;
    for (const story of feed.value.sort((a, b) => score(b) - score(a))) {
      if (!(story.time >= since && story.time <= now) || !story.title) continue;
      if (!/^https?:\/\/[^\s\p{C}]+$/u.test(story.url) || !URL.canParse(story.url)) continue;
      const key = story.url.split("#")[0];
      if (stories.has(key)) continue;
      stories.set(key, story);
      if (++count === 8) break;
    }
  }
  if (failures.size) {
    console.error(process.stderr.isTTY ? "\r\x1b[2KSkipping feeds:" : "Skipping feeds:", [...failures].join(", "));
  }
  return [...stories.values()];
}
