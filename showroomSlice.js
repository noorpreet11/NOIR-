import { createSlice } from "@reduxjs/toolkit";
export const initialState = {
  favorites: [],
  compare: [],
  builds: {},
  bookings: [],
  recent: [],
  name: "",
};
const toggle = (items, id, limit = Infinity) =>
  items.includes(id)
    ? items.filter((x) => x !== id)
    : items.length < limit
      ? [...items, id]
      : items;
const slice = createSlice({
  name: "showroom",
  initialState,
  reducers: {
    favorite(s, { payload: id }) {
      s.favorites = toggle(s.favorites, id);
    },
    compare(s, { payload: id }) {
      s.compare = toggle(s.compare, id, 3);
    },
    clear(s) {
      s.compare = [];
    },
    visit(s, { payload: id }) {
      s.recent = [id, ...s.recent.filter((x) => x !== id)].slice(0, 4);
    },
    configure(s, { payload }) {
      s.builds[payload.id] = payload;
    },
    reserve(s, { payload }) {
      s.bookings.push(payload);
    },
    cancel(s, { payload }) {
      s.bookings = s.bookings.filter((b) => b.key !== payload);
    },
    profile(s, { payload }) {
      s.name = payload;
    },
  },
});
export const {
  favorite,
  compare,
  clear,
  visit,
  configure,
  reserve,
  cancel,
  profile,
} = slice.actions;
export default slice.reducer;
