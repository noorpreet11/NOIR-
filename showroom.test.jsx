import { it, expect, afterEach, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import showroom, { compare, favorite } from "../src/features/showroomSlice";
import { monthly, validate } from "../src/logic";
import Journal from "../src/pages/Journal";
import Booking from "../src/components/Booking";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it("caps comparison at three and supports removal", () => {
  let state;
  for (const id of ["a", "b", "c", "d"]) state = showroom(state, compare(id));
  expect(state.compare).toEqual(["a", "b", "c"]);
  expect(showroom(state, compare("b")).compare).toEqual(["a", "c"]);
});
it("toggles a favourite independently", () => {
  const state = showroom(undefined, favorite("aston"));
  expect(state.favorites).toEqual(["aston"]);
  expect(showroom(state, favorite("aston")).favorites).toEqual([]);
});
it("handles zero interest and full deposits", () => {
  expect(monthly(12000, 0, 0, 12)).toBe(1000);
  expect(monthly(12000, 100, 8, 12)).toBe(0);
  expect(monthly(12000, 0, 6, 12)).toBeCloseTo(1032.8, 1);
});
const valid = {
  name: "Test Driver",
  email: "test@example.org",
  date: "2099-03-12",
  slot: "10:00",
};
it.each([
  { name: " " },
  { email: "bad" },
  { date: "2020-01-01" },
  { slot: "" },
])("rejects invalid input %o", (fields) => {
  expect(validate({ ...valid, ...fields }, "2026-12-12", [])).toBeTruthy();
});
it("blocks duplicate appointments", () =>
  expect(validate(valid, "2026-12-12", [valid])).toMatch(/already/));
it("validates the booking form and stores only appointment data", () => {
  const store = configureStore({ reducer: { showroom } });
  render(
    <MemoryRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Provider store={store}>
        <Booking car={{ id: "a", model: "Vantage" }} />
      </Provider>
    </MemoryRouter>,
  );
  const submit = screen.getByText("Save demo booking");
  fireEvent.click(submit);
  expect(screen.getByRole("alert").textContent).toMatch(/name/);
  for (const [label, k] of [
    ["Name", "name"],
    ["Email", "email"],
    ["Date", "date"],
    ["Time", "slot"],
  ])
    fireEvent.change(screen.getByLabelText(label), {
      target: { value: valid[k] },
    });
  fireEvent.click(submit);
  expect(screen.getByRole("status").textContent).toContain("Vantage");
  expect(store.getState().showroom.bookings[0]).not.toHaveProperty("email");
});
it("shows pending, empty and retry success for news", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ articles: [] }) })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        articles: [{ title: "New model", url: "https://example.org" }],
      }),
    });
  vi.stubGlobal("fetch", request);
  render(<Journal />);
  expect(screen.getByRole("status").textContent).toMatch(/Loading/);
  await screen.findByText(/No results/);
  fireEvent.click(screen.getByText("Try again"));
  await screen.findByText("New model");
  expect(request).toHaveBeenCalledTimes(2);
});
it("offers recovery when the news service fails", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
  render(<Journal />);
  await screen.findByText(/Could not load/);
  expect(screen.getByText("Try again")).toBeTruthy();
});
import { match } from "../src/pages/Guide";
import cars from "../data/cars.json";
it("interprets a USD budget without mutating the data", () => {
  const result = match(cars, "Quickest under $500k");
  expect(result[0].id).toBe("bentley");
  expect(result.every((c) => c.price <= 500000)).toBe(true);
  expect(cars[0].id).toBe("ferrari");
});
