import { useState, lazy, Suspense, useEffect, useRef } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useSelector } from "react-redux";
import { Heart, Search, Menu, X, ArrowUp } from "lucide-react";
import { useResource } from "./useResource";
import { Status, Missing } from "./components/Common";
import Home from "./pages/Home";
const Collection = lazy(() => import("./pages/Collection"));
const Vehicle = lazy(() => import("./pages/Vehicle"));
const Compare = lazy(() => import("./pages/Compare"));
const Garage = lazy(() => import("./pages/Garage"));
const Journal = lazy(() => import("./pages/Journal"));
const Gallery = lazy(() => import("./pages/Gallery"));
const Guide = lazy(() => import("./pages/Guide"));
const links = [
  ["/", "Discover"],
  ["/collection", "Collection"],
  ["/compare", "Compare"],
  ["/gallery", "Gallery"],
  ["/journal", "Journal"],
];
function Layout() {
  const resource = useResource("/api/cars");
  const { favorites, compare } = useSelector((s) => s.showroom);
  const [open, set] = useState(false);
  const { pathname } = useLocation();
  const search = useRef(null);
  const navigate = useNavigate();
  useEffect(() => {
    set(false);
    window.scrollTo(0, 0);
    search.current.close();
  }, [pathname]);
  useEffect(() => {
    const shortcut = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search.current.showModal();
      }
      if (e.key === "Escape") set(false);
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  return (
    <>
      <header>
        <Link className="logo" to="/">
          NOIR
        </Link>
        <nav className={open ? "open" : ""}>
          {links.map(([path, title]) => (
            <NavLink key={path} to={path} onClick={() => set(false)}>
              {title}
              {title === "Compare" && compare.length
                ? " (" + compare.length + ")"
                : ""}
            </NavLink>
          ))}
        </nav>
        <div className="row">
          <button
            className="plain"
            aria-label="Search cars"
            onClick={() => search.current.showModal()}
          >
            <Search size={20} />
          </button>
          <NavLink className="garage" to="/garage">
            <Heart size={17} /> My garage {favorites.length || ""}
          </NavLink>
          <button
            className="plain menu"
            aria-expanded={open}
            aria-label="Menu"
            onClick={() => set(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <dialog ref={search}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate(
              "/collection?q=" + encodeURIComponent(e.target.query.value),
            );
            search.current.close();
          }}
        >
          <div className="row">
            <input
              autoFocus
              name="query"
              aria-label="Find a car"
              placeholder="Model, brand or engine"
            />
            <button aria-label="Submit">
              <Search />
            </button>
            <button
              type="button"
              aria-label="Close"
              onClick={() => search.current.close()}
            >
              <X />
            </button>
          </div>
        </form>
      </dialog>
      <main key={pathname}>
        <Suspense
          fallback={
            <div role="status" className="wrap">
              Opening…
            </div>
          }
        >
          {resource.status === "success" ? (
            <Outlet context={resource.data} />
          ) : (
            <Status resource={resource} subject="the collection" />
          )}
        </Suspense>
      </main>
      <footer>
        <Link className="logo" to="/">
          NOIR
        </Link>
        <Link to="/guide">Concierge &amp; FAQ</Link>
        <p>Student showroom · Illustrative specifications and USD prices</p>
        <button aria-label="Back to top" onClick={() => window.scrollTo(0, 0)}>
          <ArrowUp size={18} />
        </button>
      </footer>
    </>
  );
}
export default function App() {
  return (
    <BrowserRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="collection" element={<Collection />} />
          <Route path="vehicle/:id" element={<Vehicle />} />
          <Route path="compare" element={<Compare />} />
          <Route path="garage" element={<Garage />} />
          <Route path="journal" element={<Journal />} />
          <Route path="guide" element={<Guide />} />
          <Route path="gallery" element={<Gallery />} />
          <Route path="*" element={<Missing />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
