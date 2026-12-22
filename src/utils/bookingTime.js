import { findSpace } from "../database/spaces.js";
import { findOffer, getSeatCount } from "./spaceTypes.js";
import { formatHour, isValidDate } from "./format.js";

export const startHours = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
export const durations = [1, 2, 3, 4, 5, 6, 7, 8];

export function isWithinHours(start, duration) {
  return (
    startHours.includes(start) &&
    durations.includes(duration) &&
    start + duration <= 21
  );
}

export function bookingStart(booking) {
  return new Date(`${booking.date}T${formatHour(booking.start)}:00`);
}

export function isCompleted(booking, now = new Date()) {
  const end = bookingStart(booking);
  end.setHours(booking.start + booking.duration);
  return end <= now;
}

export function sortBookings(bookings, now = new Date()) {
  return [...bookings].sort((a, b) => {
    const aDone = isCompleted(a, now);
    const bDone = isCompleted(b, now);
    if (aDone !== bDone) return aDone ? 1 : -1;
    const order = bookingStart(a) - bookingStart(b);
    return aDone ? -order : order;
  });
}

// Бронь с 10 до 12 пересекается с 11–13, но в 12 место уже свободно.
function overlaps(first, second) {
  const firstEnd = first.start + first.duration;
  const secondEnd = second.start + second.duration;
  return first.start < secondEnd && second.start < firstEnd;
}

export function getFreeSeats(input, bookings, now = new Date()) {
  const { spaceId, type, date, start, duration } = input;
  const offer = findOffer(findSpace(spaceId), type);
  if (
    !offer ||
    !isValidDate(date) ||
    !isWithinHours(start, duration) ||
    bookingStart(input) <= now
  ) {
    return [];
  }

  const busySeats = new Set();
  for (const booking of bookings) {
    if (booking.spaceId !== spaceId) continue;
    if (booking.type !== type || booking.date !== date) continue;
    if (!overlaps(input, booking)) continue;

    // В старых записях без номера места бронировали весь зал.
    if (booking.seatId == null) return [];
    busySeats.add(booking.seatId);
  }

  const free = [];
  for (let seat = 1; seat <= getSeatCount(offer); seat++) {
    if (!busySeats.has(seat)) free.push(seat);
  }
  return free;
}

export function getSchedule(form, bookings, now = new Date()) {
  // Время начала доступно, если можно забронировать хотя бы один час.
  const starts = [];
  for (const hour of startHours) {
    const interval = { ...form, start: hour, duration: 1 };
    if (getFreeSeats(interval, bookings, now).length > 0) starts.push(hour);
  }
  const start = starts.includes(form.start) ? form.start : starts[0];

  // Один и тот же номер должен оставаться свободным на весь срок.
  const durationOptions = [];
  for (const hours of durations) {
    const interval = { ...form, start, duration: hours };
    // Если двух часов подряд уже нет, три часа с тем же началом тоже не найти.
    if (getFreeSeats(interval, bookings, now).length === 0) break;
    durationOptions.push(hours);
  }

  const longest = durationOptions.at(-1);
  const duration = durationOptions.includes(form.duration) ? form.duration : longest;
  const freeSeats = getFreeSeats({ ...form, start, duration }, bookings, now);
  return { starts, start, durationOptions, duration, freeSeats };
}
