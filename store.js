import { configureStore } from "@reduxjs/toolkit";
import showroom, { initialState } from "./features/showroomSlice";
const key = "noir-garage-v2";
function load() {
  try {
    const state = JSON.parse(localStorage.getItem(key));
    if (
      state &&
      Object.keys(initialState).every(
        (k) =>
          state[k] != null &&
          typeof state[k] === typeof initialState[k] &&
          Array.isArray(state[k]) === Array.isArray(initialState[k]),
      )
    )
      return { showroom: state };
  } catch {}
}
export const store = configureStore({
  reducer: { showroom },
  preloadedState: load(),
});
store.subscribe(() => {
  try {
    localStorage.setItem(key, JSON.stringify(store.getState().showroom));
  } catch {
    console.warn("Garage changes are limited to this session.");
  }
});
