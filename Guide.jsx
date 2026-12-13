import { useState } from "react";
import { Link } from "react-router-dom";
import { useCars, money } from "../components/Common";
export function match(cars, input) {
  const q = input.toLowerCase();
  const amount = q
    .replace(/,/g, "")
    .match(/(?:under|budget|below|max|\$)\s*\$?([\d.]+)\s*([km])?/);
  const cap = amount
    ? Number(amount[1]) * ({ k: 1000, m: 1000000 }[amount[2]] || 1)
    : Infinity;
  const named = cars.filter(
    (c) =>
      q.includes(c.model.toLowerCase()) || q.includes(c.brand.toLowerCase()),
  );
  const pool = (named.length ? named : cars).filter(
    (c) =>
      c.price <= cap && (!q.includes("hybrid") || c.engine.includes("Hybrid")),
  );
  if (
    !named.length &&
    !amount &&
    !/fast|power|cheap|hybrid|quick|speed/.test(q)
  )
    return [];
  return pool
    .sort((a, b) =>
      /power/.test(q)
        ? b.hp - a.hp
        : /speed/.test(q)
          ? b.speed - a.speed
          : /fast|quick/.test(q)
            ? a.sprint - b.sprint
            : a.price - b.price,
    )
    .slice(0, 3);
}
export default function Guide() {
  const cars = useCars();
  const [q, set] = useState("");
  const [answer, ask] = useState(null);
  return (
    <section className="wrap">
      <small className="line">About NOIR</small>
      <h1>Concierge</h1>
      <p>
        NOIR is a student-built virtual showroom for exploring design,
        performance and cost in one place.
      </p>
      <section className="panel">
        <h2>Find your model</h2>
        <p>
          This local, rule-based guide knows the collection. Ask about a model,
          a budget or a performance goal.
        </p>
        <div className="row choices">
          {[
            "Quickest under $500k",
            "Most powerful hybrid",
            "Porsche vs Ferrari",
          ].map((text) => (
            <button
              key={text}
              onClick={() => {
                set(text);
                ask(text);
              }}
            >
              {text}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(q);
          }}
        >
          <label>
            Your question
            <input
              required
              value={q}
              onChange={(e) => set(e.target.value)}
              placeholder="Highest top speed under $2m"
            />
          </label>
          <button className="cta">Ask NOIR</button>
        </form>
        {answer && (
          <div role="status">
            <p>Matches for “{answer}”</p>
            {match(cars, answer).length
              ? match(cars, answer).map((c) => (
                  <p key={c.id}>
                    <Link to={"/vehicle/" + c.id}>
                      {c.brand} {c.model} ↗
                    </Link>{" "}
                    · {money(c.price)} · {c.hp} hp · 0–100 in {c.sprint}s ·{" "}
                    {c.speed} km/h
                  </p>
                ))
              : "No match. Try a model name or a higher budget."}
          </div>
        )}
      </section>
      <h2>Common questions</h2>
      <details>
        <summary>How do I arrange a test drive?</summary>
        <p>
          Open a model from the collection, choose a future date and save a demo
          slot. You can cancel it in My garage. No real appointment is made.
        </p>
      </details>
      <details>
        <summary>Where are my selections saved?</summary>
        <p>
          Your browser keeps favourites, recent models, builds and appointments
          on this device. Clearing site data removes them.
        </p>
      </details>
      <details>
        <summary>What does the race measure?</summary>
        <p>
          It compares the sample 0–100 km/h times using a constant acceleration
          model. It does not account for traction or gear changes.
        </p>
      </details>
    </section>
  );
}
