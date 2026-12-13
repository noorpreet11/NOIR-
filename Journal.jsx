import { useResource } from "../useResource";
import { Status } from "../components/Common";
export default function Journal() {
  const news = useResource("/api/news", "articles");
  return (
    <section className="wrap">
      <small className="line">
        Automotive news / {news.provider || "Journal"}
      </small>
      <h1>Journal</h1>
      {news.fetchedAt && (
        <p>
          {news.stale ? "Feed offline · Saved headlines from " : "Fetched "}
          {new Date(news.fetchedAt).toLocaleString()}
        </p>
      )}
      {news.status === "success" ? (
        news.data.map((a) => (
          <article key={a.url} className="panel">
            <small>
              {a.source?.name}{" "}
              {a.publishedAt &&
                " · " + new Date(a.publishedAt).toLocaleDateString()}
            </small>
            <h3>{a.title}</h3>
            <p>{a.description}</p>
            {/^https?:\/\//.test(a.url) && (
              <a href={a.url} target="_blank" rel="noreferrer">
                Read story ↗
              </a>
            )}
          </article>
        ))
      ) : (
        <>
          <Status resource={news} subject="live headlines" />
          {news.status === "error" && (
            <p>
              The news feeds are unreachable. Check your connection and retry.
              The showroom works independently.
            </p>
          )}
        </>
      )}
    </section>
  );
}
