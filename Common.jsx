import { useDispatch, useSelector } from "react-redux";
import { Link, useOutletContext } from "react-router-dom";
import { Heart, ArrowUpRight, Columns2 } from "lucide-react";
import { compare, favorite } from "../features/showroomSlice";
export const money = (value) => "$" + Math.round(value).toLocaleString("en-US");
export function Status({ resource, subject }) {
  const { status, retry } = resource;
  return (
    <section className="wrap" role="status">
      {status === "loading" ? (
        <div className="shimmer">Loading {subject}…</div>
      ) : (
        <>
          <p>
            {status === "empty" ? "No results for" : "Could not load"} {subject}
            .
          </p>
          <button onClick={retry}>Try again</button>
        </>
      )}
    </section>
  );
}
export function Actions({ car: { id, model } }) {
  const { favorites, compare: list } = useSelector((s) => s.showroom);
  const dispatch = useDispatch();
  const saved = favorites.includes(id),
    active = list.includes(id);
  const full = !active && list.length === 3;
  return (
    <div className="row">
      <button
        aria-label={"Save " + model}
        aria-pressed={saved}
        onClick={() => dispatch(favorite(id))}
      >
        <Heart size={17} fill={saved ? "currentColor" : "none"} />
        {saved ? "Saved" : "Save"}
      </button>
      {full ? (
        <Link to="/compare">Compare full (3)</Link>
      ) : (
        <button aria-pressed={active} onClick={() => dispatch(compare(id))}>
          <Columns2 size={16} />
          {active ? "Added" : "Compare"}
        </button>
      )}
    </div>
  );
}
export function Cards({ list }) {
  return (
    <div className="grid">
      {list.map((car) => (
        <article key={car.id}>
          <Link to={"/vehicle/" + car.id}>
            <img loading="lazy" src={car.photos[0]} alt={car.model} />
            <div className="pad">
              <small>{car.brand}</small>
              <h3>
                {car.model} <ArrowUpRight size={22} />
              </h3>
              <p>
                {car.engine} · {car.hp} hp
              </p>
            </div>
          </Link>
          <Actions car={car} />
        </article>
      ))}
    </div>
  );
}
export function Specs({ car }) {
  return (
    <dl>
      {[
        [car.hp, "hp", "Power"],
        [car.sprint, "s", "0–100 km/h"],
        [car.speed, "km/h", "Top speed"],
      ].map(([value, unit, label]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            {value} <span>{unit}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
export function Missing() {
  return (
    <section className="wrap">
      <h1>Off course.</h1>
      <Link to="/collection">Return to collection →</Link>
    </section>
  );
}
export const useCars = () => useOutletContext();
