const { XMLParser } = require("fast-xml-parser");
const feeds = [
  ["Motor1", "https://www.motor1.com/rss/news/all/"],
  ["Carscoops", "https://www.carscoops.com/feed/"],
];
function clean(s) {
  return typeof s === "string"
    ? s
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    : "";
}
function normalize(items, name) {
  const articles = [];
  const seen = new Set();
  for (const entry of [].concat(items || [])) {
    const url = entry?.link || entry?.url;
    const title = clean(entry?.title);
    if (
      !title ||
      typeof url !== "string" ||
      !/^https?:\/\//i.test(url) ||
      !URL.canParse(url) ||
      seen.has(url)
    )
      continue;
    seen.add(url);
    const time = Date.parse(entry.pubDate || entry.publishedAt);
    articles.push({
      title,
      url,
      description: clean(entry.description).slice(0, 320),
      source: { name: clean(entry.source?.name) || name },
      publishedAt: Number.isFinite(time) ? new Date(time).toISOString() : null,
    });
    if (articles.length === 5) break;
  }
  if (!articles.length) throw Error("Empty news feed");
  return { articles, provider: name, fetchedAt: new Date().toISOString() };
}
async function request(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(8500),
    headers: { "User-Agent": "NOIR-Showroom/1.0 RSS Reader" },
  });
  if (!response.ok) throw Error("Upstream request failed");
  return response;
}
async function fetchFeed([name, url]) {
  const xml = await (await request(url)).text();
  if (xml.length > 1500000 || /<!DOCTYPE/i.test(xml))
    throw Error("Invalid feed");
  const channel = new XMLParser({ parseTagValue: false }).parse(xml)?.rss
    ?.channel;
  return normalize(channel?.item, name);
}
async function load(key) {
  if (key) {
    const url = new URL("https://gnews.io/api/v4/search");
    url.search = new URLSearchParams({
      q: "Ferrari OR Porsche OR Bugatti OR Lamborghini OR McLaren",
      lang: "en",
      max: "5",
      apikey: key,
    });
    try {
      return normalize((await (await request(url)).json()).articles, "GNews");
    } catch {
      console.warn("GNews unavailable. Trying automotive RSS.");
    }
  }
  // Give Motor1 a head start, then allow the first working source to win.
  const primary = fetchFeed(feeds[0]);
  const early = await Promise.race([
    primary.catch(() => null),
    new Promise((resolve) => setTimeout(() => resolve(null), 1500)),
  ]);
  return early || Promise.any([primary, fetchFeed(feeds[1])]);
}
function createNews(key) {
  let cache, pending;
  return async function news() {
    const age = cache ? Date.now() - Date.parse(cache.fetchedAt) : Infinity;
    if (age < 600000) return cache;
    if (!pending)
      pending = load(key)
        .then((data) => (cache = data))
        .finally(() => {
          pending = null;
        });
    try {
      return await pending;
    } catch (err) {
      if (age < 86400000) return { ...cache, stale: true };
      throw err;
    }
  };
}
module.exports = { createNews };
