import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, ArrowUpRight } from "lucide-react";
import { useCars, Specs, Cards } from "../components/Common";
const number = (n) => String(n).padStart(2, "0");
export default function Home() {
  const cars = useCars(),
    featured = cars.slice(0, 5);
  const [i, set] = useState(0);
  const car = featured[i];
  const step = (n) => set((i + n + featured.length) % featured.length);
  return (
    <>
      <section className="hero" aria-label="Featured cars">
        <img
          key={car.id}
          className="heroImage"
          src={car.photos[0]}
          alt={car.brand + " " + car.model}
          fetchPriority="high"
        />
        <div className="intro" key={i} aria-live="polite">
          <small className="line">
            {car.brand} &nbsp; / &nbsp; {car.engine}
          </small>
          <h1>{car.model}</h1>
          <Link className="cta" to={"/vehicle/" + car.id}>
            Explore model <ArrowUpRight size={19} />
          </Link>
        </div>
        <div className="controls">
          <Specs car={car} />
          <div className="row">
            <span className="counter">{number(i + 1)}</span>
            <div className="track">
              <i style={{ width: ((i + 1) * 100) / featured.length + "%" }} />
            </div>
            <span className="counter muted">{number(featured.length)}</span>
            <button aria-label="Previous model" onClick={() => step(-1)}>
              <ArrowLeft />
            </button>
            <button aria-label="Next model" onClick={() => step(1)}>
              <ArrowRight />
            </button>
          </div>
        </div>
      </section>
      <section className="wrap">
        <small className="line">Selected models</small>
        <div className="between">
          <h2>The collection</h2>
          <Link to="/collection">
            View all <ArrowRight size={17} />
          </Link>
        </div>
        <Cards list={cars.slice(1, 4)} />
      </section>
      <section className="banner">
        <small>NOIR / Performance lab</small>
        <h2>Head to head</h2>
        <Link className="cta" to="/compare">
          Run a simulation <ArrowRight size={18} />
        </Link>
      </section>
    </>
  );
}
