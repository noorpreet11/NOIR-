import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { useCars, money } from "../components/Common";
import { compare, clear } from "../features/showroomSlice";
function Arena({ cars }) {
  const [elapsed, set] = useState(null);
  const [run, startRace] = useState(0);
  const limit = Math.max(...cars.map((c) => c.sprint));
  useEffect(() => {
    if (!run) return;
    const start = performance.now();
    let frame;
    function tick(now) {
      const t = (now - start) / 1000 - 3;
      set(Math.min(t, limit));
      if (t < limit) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, limit]);
  const fastest = Math.min(...cars.map((c) => c.sprint));
  return (
    <div className="panel">
      <small>NOIR Arena / Simulation</small>
      <h2>Race to 100</h2>
      <p>Illustration using constant acceleration and sample sprint times.</p>
      {cars.map((c) => {
        const speed = Math.min(100, Math.max(0, (elapsed / c.sprint) * 100));
        return (
          <div key={c.id}>
            <div className="between">
              {c.model}
              <b>{Math.floor(speed)} km/h</b>
            </div>
            <div className="meter">
              <i style={{ width: speed + "%" }} />
            </div>
          </div>
        );
      })}
      <button
        className="cta"
        disabled={elapsed !== null && elapsed < limit}
        onClick={() => {
          set(-3);
          startRace((n) => n + 1);
        }}
      >
        {elapsed === null
          ? "Start race"
          : elapsed < 0
            ? Math.ceil(-elapsed)
            : elapsed < limit
              ? elapsed.toFixed(2) + " s"
              : "Race again"}
      </button>
      {elapsed >= fastest && (
        <p role="status">
          First to 100 ·{" "}
          {cars
            .filter((c) => c.sprint === fastest)
            .map((c) => c.model)
            .join(" & ")}{" "}
          in {fastest}s
        </p>
      )}
    </div>
  );
}
export default function Compare() {
  const cars = useCars();
  const ids = useSelector((s) => s.showroom.compare);
  const shortlist = ids
    .map((id) => cars.find((c) => c.id === id))
    .filter(Boolean);
  const dispatch = useDispatch();
  const list = shortlist.length ? shortlist : cars.slice(0, 2);
  return (
    <section className="wrap">
      <small className="line">Performance lab</small>
      <h1>Compare</h1>
      <p>
        {shortlist.length
          ? "Select up to three cars."
          : "Sample pairing shown. Choose your own models below."}
      </p>
      <div className="row choices">
        {cars.map((c) => (
          <button
            key={c.id}
            disabled={ids.length >= 3 && !ids.includes(c.id)}
            aria-pressed={ids.includes(c.id)}
            onClick={() => dispatch(compare(c.id))}
          >
            {c.model}
          </button>
        ))}
        {ids.length > 0 && (
          <button onClick={() => dispatch(clear())}>Reset</button>
        )}
      </div>
      <div className="grid comparison">
        {list.map((c) => (
          <article key={c.id}>
            <Link to={"/vehicle/" + c.id}>
              <img src={c.photos[0]} alt={c.model} />
              <div className="pad">
                <small>{c.brand}</small>
                <h3>{c.model}</h3>
                {[
                  ["hp", "Power", " hp"],
                  ["sprint", "0–100", " s"],
                  ["speed", "Top speed", " km/h"],
                  ["price", "Price", ""],
                ].map(([key, label, unit]) => {
                  const values = list.map((car) => car[key]),
                    lower = ["sprint", "price"].includes(key);
                  const best = lower
                    ? Math.min(...values)
                    : Math.max(...values);
                  return (
                    <div key={key}>
                      <div className="between">
                        {label}
                        <b className={best === c[key] ? "gold" : ""}>
                          {key === "price" ? money(c[key]) : c[key] + unit}
                        </b>
                      </div>
                      <div className="meter">
                        <i
                          style={{
                            width: (c[key] / Math.max(...values)) * 100 + "%",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Link>
          </article>
        ))}
      </div>
      {list.length > 1 ? (
        <Arena key={list.map((c) => c.id).join()} cars={list} />
      ) : (
        <p>Add a second model to run a sprint.</p>
      )}
    </section>
  );
}
