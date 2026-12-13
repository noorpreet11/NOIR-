import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useState, useEffect } from "react";
import { Actions, Missing, Specs, money, useCars } from "../components/Common";
import Booking from "../components/Booking";
import { visit, configure } from "../features/showroomSlice";
import { monthly } from "../logic";
const options = {
  Paint: ["Obsidian", "Pearl", "Rosso"],
  Wheels: ["Standard", "Forged"],
  Interior: ["Leather", "Alcantara"],
};
function Studio({ car }) {
  const stored = useSelector((s) => s.showroom.builds[car.id]);
  const [spec, set] = useState(
    stored?.spec || {
      Paint: "Obsidian",
      Wheels: "Standard",
      Interior: "Leather",
    },
  );
  const dispatch = useDispatch();
  const price =
    car.price +
    (spec.Paint === "Obsidian" ? 0 : 5000) +
    (spec.Wheels === "Forged" ? 9800 : 0) +
    (spec.Interior === "Leather" ? 0 : 4200);
  const [terms, change] = useState({ down: 20, rate: 6, months: 48 });
  const { down, rate, months } = terms;
  const payment = monthly(price, down, rate, months);
  const saved =
    stored && Object.keys(options).every((k) => stored.spec[k] === spec[k]);
  return (
    <>
      <section className="panel">
        <small>NOIR Studio</small>
        <h2>Personalise</h2>
        <p>Options update the estimate. Photos show the original finish.</p>
        {Object.entries(options).map(([key, items]) => (
          <label key={key}>
            {key}
            <select
              value={spec[key]}
              onChange={(e) => set({ ...spec, [key]: e.target.value })}
            >
              {items.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        ))}
        <h3>{money(price)}</h3>
        <div className="row">
          <button
            className="cta"
            disabled={saved}
            onClick={() => dispatch(configure({ id: car.id, spec, price }))}
          >
            {saved ? "Saved to garage" : "Save build"}
          </button>
          <button onClick={() => window.print()}>Print / PDF</button>
        </div>
      </section>
      <section className="panel">
        <small>Finance estimate</small>
        <h2>Monthly EMI</h2>
        {[
          ["down", "Deposit", 0, 100, 5, "%"],
          ["rate", "Annual rate", 0, 18, 0.5, "%"],
          ["months", "Term", 12, 84, 12, " months"],
        ].map(([k, label, min, max, step, unit]) => (
          <label key={k}>
            {label} · {terms[k]}
            {unit}
            <input
              type="range"
              {...{ min, max, step }}
              value={terms[k]}
              onChange={(e) => change({ ...terms, [k]: +e.target.value })}
            />
          </label>
        ))}
        <h3>{money(payment)} / month</h3>
        <p>
          Interest over term ·{" "}
          {money(payment * months - price * (1 - down / 100))}
        </p>
        <p>Fixed rate, excluding taxes and fees.</p>
      </section>
    </>
  );
}
export default function Vehicle() {
  const { id } = useParams();
  const car = useCars().find((c) => c.id === id);
  const [photo, set] = useState(0);
  const dispatch = useDispatch();
  useEffect(() => {
    if (car) dispatch(visit(car.id));
  }, [car, dispatch]);
  if (!car) return <Missing />;
  return (
    <div className="wrap">
      <Link to="/collection">← Collection</Link>
      <section className="detail">
        <div>
          <img className="cover" alt={car.model} src={car.photos[photo]} />
          <div className="thumbs">
            {car.photos.map((src, i) => (
              <button
                key={src}
                aria-pressed={i === photo}
                onClick={() => set(i)}
              >
                <img src={src} alt={"View " + (i + 1)} />
              </button>
            ))}
          </div>
        </div>
        <div>
          <small className="line">
            {car.brand} / {car.engine}
          </small>
          <h1>{car.model}</h1>
          <Specs car={car} />
          <p>From {money(car.price)}</p>
          <Actions car={car} />
        </div>
      </section>
      <div className="grid">
        <Studio car={car} />
        <Booking car={car} />
      </div>
    </div>
  );
}
