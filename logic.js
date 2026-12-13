export function monthly(price, down, rate, months) {
  const principal = price * (1 - down / 100),
    r = rate / 1200;
  return r ? (principal * r) / (1 - (1 + r) ** -months) : principal / months;
}
export function today(date = new Date()) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export function validate({ name, email, date, slot }, now, bookings) {
  if (name.trim().length < 2)
    return "Enter at least two characters for your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    return "Enter a valid email address.";
  if (!date || date <= now) return "Choose a future date.";
  if (!slot) return "Choose a time.";
  if (bookings.some((b) => b.date === date && b.slot === slot))
    return "You already have a drive at this time.";
  return "";
}
