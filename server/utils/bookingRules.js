// utils/bookingRules.js: when the restaurant is open, shared by reservations and events.

export const TIMES = ['11:00', '12:00', '13:00', '17:00', '18:00', '19:00', '20:00'];
export const TABLES = 5; // tables available in each time slot

// Today as "YYYY-MM-DD" in local time
export function today() {
  return new Date().toLocaleDateString('en-CA');
}

// Returns an error message if we can't take a booking then, or null if it's OK
export function checkDateAndTime(date, time) {
  if (!date || !time) return 'Date and time are required';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'Date must be YYYY-MM-DD';
  if (date < today()) return 'You cannot book a date in the past';
  if (new Date(date + 'T00:00').getDay() === 1) return 'Sorry, we are closed on Mondays';
  if (!TIMES.includes(time)) return `Please choose one of these times: ${TIMES.join(', ')}`;
  return null;
}