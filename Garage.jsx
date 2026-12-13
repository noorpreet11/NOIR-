import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { cancel, profile } from "../features/showroomSlice";
import { useCars, Cards, money } from "../components/Common";
export default function Garage() {
  const cars = useCars(),
    find = (id) => cars.find((c) => c.id === id);
  const { name, builds, favorites, recent, bookings } = useSelector(
    (s) => s.showroom,
  );
  const dispatch = useDispatch();
  const [value, set] = useState("");
  return (
    <section className="wrap">
      <small>Local profile / This browser</small>
      <h1>{name ? name + "’s garage" : "My garage"}</h1>
      {name ? (
        <button onClick={() => dispatch(profile(""))}>
          Clear display name
        </button>
      ) : (
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            dispatch(profile(value.trim()));
          }}
        >
          <input
            placeholder="Display name"
            aria-label="Display name"
            required
            maxLength={24}
            value={value}
            onChange={(e) => set(e.target.value)}
          />
          <button disabled={!value.trim()}>Personalise</button>
        </form>
      )}
      <h2>Saved models</h2>
      {favorites.length ? (
        <Cards list={favorites.map(find).filter(Boolean)} />
      ) : (
        <Link to="/collection">Explore cars to save →</Link>
      )}
      <h2>Studio builds</h2>
      {Object.values(builds).length ? (
        Object.values(builds).map((b) => (
          <p key={b.id}>
            <Link to={"/vehicle/" + b.id}>
              {find(b.id)?.model} · {Object.values(b.spec).join(" / ")} ·{" "}
              {money(b.price)} ↗
            </Link>
          </p>
        ))
      ) : (
        <p>Save options from any model page.</p>
      )}
      <h2>Demo bookings</h2>
      {bookings.length ? (
        bookings.map((b) => (
          <div className="between" key={b.key}>
            <p>
              {find(b.id)?.model} · {b.date} · {b.slot}
            </p>
            <div className="row">
              <button onClick={() => window.print()}>Print</button>
              <button onClick={() => dispatch(cancel(b.key))}>Cancel</button>
            </div>
          </div>
        ))
      ) : (
        <p>No drives scheduled.</p>
      )}
      {recent.length > 0 && (
        <>
          <h2>Recently viewed</h2>
          <Cards list={recent.map(find).filter(Boolean)} />
        </>
      )}
    </section>
  );
}
