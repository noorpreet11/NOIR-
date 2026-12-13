import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { reserve } from "../features/showroomSlice";
import { today, validate } from "../logic";
export default function Booking({ car }) {
  const { bookings, name } = useSelector((s) => s.showroom);
  const [values, set] = useState({ name, email: "", date: "", slot: "" });
  const [error, report] = useState("");
  const [done, finish] = useState(false);
  const dispatch = useDispatch();
  const field = (k) => ({
    value: values[k],
    onChange: (e) => {
      set({ ...values, [k]: e.target.value });
      report("");
    },
  });
  function submit(e) {
    e.preventDefault();
    const problem = validate(values, today(), bookings);
    if (problem) return report(problem);
    const { date, slot } = values;
    dispatch(reserve({ id: car.id, key: date + slot, date, slot }));
    finish(true);
  }
  return (
    <section className="panel">
      <small>Private viewing</small>
      <h2>Test drive</h2>
      <p>Local demo only. No details are sent to a dealer.</p>
      {done ? (
        <div role="status">
          <p>
            {car.model} · {values.date} at {values.slot} saved to this browser.
          </p>
          <Link to="/garage">View booking →</Link>
        </div>
      ) : (
        <form noValidate onSubmit={submit}>
          <label>
            Name
            <input {...field("name")} required />
          </label>
          <label>
            Email
            <input {...field("email")} type="email" required />
          </label>
          <label>
            Date
            <input {...field("date")} type="date" min={today()} required />
          </label>
          <label>
            Time
            <select {...field("slot")} required>
              <option value="">Choose a time</option>
              {["10:00", "12:00", "14:00", "16:00"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="cta">Save demo booking</button>
        </form>
      )}
    </section>
  );
}
