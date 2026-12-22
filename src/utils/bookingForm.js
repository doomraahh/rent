import { findOffer } from "./spaceTypes.js";
import { isValidDate, localDate } from "./format.js";

// После входа возвращаем выбор гостя только для того же коворкинга.
export function createBookingForm(space, user, location, now) {
  if (!space) return null;

  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const draft =
    location.state?.draft?.spaceId === space.id ? location.state.draft : null;
  const requestedType =
    draft?.type ?? new URLSearchParams(location.search).get("type");
  return {
    spaceId: space.id,
    type: findOffer(space, requestedType)?.type ?? "desk",
    date: isValidDate(draft?.date) ? draft.date : localDate(tomorrow),
    start: Number(draft?.start) || 9,
    duration: Number(draft?.duration) || 2,
    name: user?.firstName || user?.name?.split(" ")[0] || "",
    phone: "",
    seatId: draft?.seatId ?? null,
  };
}

export function validateContacts(name, phone) {
  if (!name.trim()) return "Укажите имя";

  const digits = phone.replace(/\D/g, "");
  const allowed = /^[0-9+()\s-]+$/.test(phone);
  if (!allowed || digits.length < 10 || digits.length > 15) {
    return "Укажите телефон из 10–15 цифр";
  }
  return "";
}
