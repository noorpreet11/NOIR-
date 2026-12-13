import { useRef, useState } from "react";
import { useCars } from "../components/Common";
export default function Gallery() {
  const cars = useCars();
  const [frame, set] = useState(1);
  const modal = useRef(null);
  const [photo, select] = useState(null);
  return (
    <section className="wrap">
      <small className="line">The engineering archive</small>
      <h1>Inside the machine</h1>
      <img
        className="sequence"
        alt="Exploded assembly view"
        src={"/frames/ezgif-frame-" + String(frame).padStart(3, "0") + ".jpg"}
      />
      <label>
        Drag to disassemble · {frame} / 217
        <input
          type="range"
          min="1"
          max="217"
          value={frame}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <h2>Studio archive</h2>
      <div className="grid">
        {cars.map((c) => (
          <button
            className="tile"
            key={c.id}
            onClick={() => {
              select(c);
              modal.current.showModal();
            }}
          >
            <img loading="lazy" src={c.photos[1]} alt={c.model} />
          </button>
        ))}
      </div>
      <dialog ref={modal} onClick={() => modal.current.close()}>
        <button>Close ×</button>
        {photo && (
          <img className="full" alt={photo.model} src={photo.photos[1]} />
        )}
      </dialog>
    </section>
  );
}
