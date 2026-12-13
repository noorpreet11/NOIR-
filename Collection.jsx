import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Cards, useCars, money } from "../components/Common";
export default function Collection() {
  const cars = useCars();
  const [params, set] = useSearchParams();
  const q = params.get("q") || "";
  const [sort, order] = useState("Featured");
  const [max, budget] = useState(4200000);
  const list = useMemo(() => {
    const filtered = cars.filter(
      (c) =>
        c.price <= max &&
        [c.brand, c.model, c.engine]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    );
    if (sort === "Power") filtered.sort((a, b) => b.hp - a.hp);
    if (sort === "Price") filtered.sort((a, b) => a.price - b.price);
    return filtered;
  }, [cars, q, max, sort]);
  return (
    <section className="wrap">
      <small className="line">Showroom / {list.length} models</small>
      <h1>The collection</h1>
      <div className="filters">
        <input
          aria-label="Search collection"
          type="search"
          value={q}
          placeholder="Search marque, model or engine"
          onChange={(e) => set({ q: e.target.value }, { replace: true })}
        />
        <label>
          Budget up to {money(max)}
          <input
            type="range"
            min="100000"
            max="4200000"
            step="10000"
            value={max}
            onChange={(e) => budget(+e.target.value)}
          />
        </label>
        <select
          aria-label="Sort by"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          <option>Featured</option>
          <option value="Power">Highest power</option>
          <option value="Price">Lowest price</option>
        </select>
      </div>
      {list.length ? (
        <Cards list={list} />
      ) : (
        <p>
          No models match.{" "}
          <button
            onClick={() => {
              set({});
              budget(4200000);
            }}
          >
            Reset filters
          </button>
        </p>
      )}
    </section>
  );
}
