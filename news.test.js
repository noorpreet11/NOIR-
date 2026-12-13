// @vitest-environment node
import { it, expect, vi, afterEach } from "vitest";
import { createNews } from "../news.cjs";
const rss = async () =>
  new Response(
    "<rss><channel><item><title>Test &amp; Review</title><link>https://example.org/a</link></item><item><title>Bad link</title><link>javascript:void(0)</link></item></channel></rss>",
  );
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
it("returns keyless news and shares concurrent and cached requests", async () => {
  const fetchMock = vi.fn(rss);
  vi.stubGlobal("fetch", fetchMock);
  const news = createNews();
  const [a, b] = await Promise.all([news(), news()]);
  expect(a).toEqual(b);
  expect(a.articles).toHaveLength(1);
  expect(a.articles[0].title).toEqual("Test & Review");
  expect(await news()).toEqual(a);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
it("falls back on rejected credentials and malformed primary feed", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn(rss)
      .mockResolvedValueOnce(new Response("", { status: 401 }))
      .mockResolvedValueOnce(new Response("<html/>")),
  );
  expect((await createNews("invalid")()).provider).toBe("Carscoops");
});
it("labels stale data during outages and expires it after a day", async () => {
  vi.useFakeTimers();
  vi.stubGlobal(
    "fetch",
    vi.fn().mockImplementationOnce(rss).mockRejectedValue(Error("offline")),
  );
  const news = createNews();
  await news();
  vi.advanceTimersByTime(610000);
  expect((await news()).stale).toBe(true);
  vi.advanceTimersByTime(86400000);
  await expect(news()).rejects.toThrow();
});
