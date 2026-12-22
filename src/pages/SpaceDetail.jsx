import React, { useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { findSpace } from "../database/spaces.js";
import { getCity } from "../database/cities.js";
import { localDate } from "../utils/format.js";
import { findOffer, getSeatCount, typeLabel, seatsLabel } from "../utils/spaceTypes.js";
import { createBookingForm, validateContacts } from "../utils/bookingForm.js";
import { getFreeSeats, getSchedule } from "../utils/bookingTime.js";
import { useNow } from "../hooks/useNow.js";
import BookingControls from "../components/BookingControls.jsx";
import SeatPlan from "../components/SeatPlan.jsx";
import BookingSummary from "../components/BookingSummary.jsx";
import BookingConfirmation from "../components/BookingConfirmation.jsx";

export default function SpaceDetail({ bookings, addBooking, user, storageReady }) {
  const { id } = useParams();
  const location = useLocation();
  const now = useNow();
  const space = findSpace(id);
  const [form, setForm] = useState(() =>
    createBookingForm(space, user, location, now),
  );
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  if (!space) {
    return (
      <div className="empty-state">
        <h1>Коворкинг не найден</h1>
        <Link to="/">В каталог</Link>
      </div>
    );
  }

  const city = getCity(space.cityId);
  const offer = findOffer(space, form.type);
  const isDesk = offer.type === "desk";
  const offerLabel = typeLabel(offer.type);
  const seatCount = getSeatCount(offer);
  const schedule = getSchedule(form, bookings, now);
  const { start, duration, freeSeats } = schedule;
  const validInterval = freeSeats.length > 0;
  const total = validInterval ? offer.price * duration : null;

  // Если расписание изменилось, прежний выбор места нужно подтвердить заново.
  const sameTime = form.start === start && form.duration === duration;
  const selected = storageReady && sameTime && freeSeats.includes(form.seatId);
  const draft = {
    spaceId: space.id,
    type: form.type,
    date: form.date,
    start,
    duration,
    seatId: selected ? form.seatId : null,
  };

  function changeInterval(event) {
    const { name, value } = event.target;
    const numeric = name === "start" || name === "duration";
    setForm({
      ...form,
      start: start ?? form.start,
      duration: duration ?? form.duration,
      [name]: numeric ? Number(value) : value,
      seatId: null,
    });
    setError("");
  }

  function changeContact(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setError("");
  }

  function submit(e) {
    e.preventDefault();
    if (!user) {
      setError("Войдите в аккаунт для бронирования");
      return;
    }
    // Между выбором места и отправкой формы выбранный час мог уже наступить.
    if (!selected || !getFreeSeats(form, bookings).includes(form.seatId)) {
      setError("Выберите свободное место и время");
      return;
    }
    const message = validateContacts(form.name, form.phone);
    if (message) {
      setError(message);
      return;
    }

    const booking = {
      ...form,
      name: form.name.trim(),
      phone: form.phone.trim(),
      userId: user.id,
      id: crypto.randomUUID(),
      total,
    };
    if (addBooking(booking)) {
      setSuccess(booking);
      setError("");
      window.scrollTo(0, 0);
    }
  }

  if (success) {
    return (
      <BookingConfirmation
        booking={success}
        space={space}
        city={city}
        onAnother={() => {
          setSuccess(null);
          setForm({ ...form, start, duration, seatId: null });
        }}
      />
    );
  }
  return (
    <>
      <Link className="back-link" to="/">
        В каталог
      </Link>
      <div className="page-heading">
        <h1>{isDesk ? "Выберите рабочее место" : "Выберите пространство"}</h1>
        <p className="lead">
          {space.name} · {city.name}
        </p>
      </div>
      <form className="reservation-layout" onSubmit={submit}>
        <section
          className="reservation-map-panel"
          aria-label="Выбор места и времени"
        >
          <BookingControls
            offers={space.offers}
            form={form}
            today={localDate(now)}
            schedule={schedule}
            onChange={changeInterval}
          />
          <h2 className="reservation-map-title">
            {isDesk
              ? "Выберите место на схеме"
              : `${offerLabel} · ${seatsLabel(offer.capacity)}`}
          </h2>
          <div className="seat-legend">
            <span>
              <i />
              Свободно
            </span>
            <span>
              <i className="seat-legend__busy" />
              Занято
            </span>
            <span>
              <i className="seat-legend__selected" />
              Выбрано
            </span>
          </div>
          {!validInterval && (
            <p role="alert" className="alert">
              На выбранное время свободных мест нет. Выберите другое время или
              дату
            </p>
          )}
          <SeatPlan
            count={seatCount}
            label={isDesk ? "Место" : offerLabel}
            isDesk={isDesk}
            freeSeats={freeSeats}
            selectedSeat={draft.seatId}
            disabled={!storageReady || !validInterval}
            onSelect={(seatId) => {
              setForm({ ...form, start, duration, seatId });
              setError("");
            }}
          />
          <section className="reservation-about" aria-label="О пространстве">
            <p>{space.description}</p>
            <p>{space.amenities.join(" · ")}</p>
            <p>09:00–21:00 · От 1 до 8 часов</p>
          </section>
        </section>
        <BookingSummary
          space={space}
          city={city}
          offer={offer}
          draft={draft}
          total={total}
        >
          {user ? (
            <>
              <div className="reservation-contact">
                <label className="form__field">
                  Имя
                  <input
                    required
                    className="form__control"
                    name="name"
                    autoComplete="given-name"
                    maxLength={80}
                    value={form.name}
                    onChange={changeContact}
                  />
                </label>
                <label className="form__field">
                  Телефон
                  <input
                    required
                    type="tel"
                    className="form__control"
                    name="phone"
                    autoComplete="tel"
                    maxLength={24}
                    value={form.phone}
                    onChange={changeContact}
                    placeholder="+7 900 000-00-00"
                  />
                </label>
              </div>
              {error && (
                <p className="alert" role="alert">
                  {error}
                </p>
              )}
              <button
                className="button reservation-confirm"
                type="submit"
                disabled={!selected}
              >
                Подтвердить бронирование
              </button>
            </>
          ) : (
            <div className="reservation-login">
              <Link className="button" to="/login" state={{ draft }}>
                Войти и забронировать
              </Link>
            </div>
          )}
        </BookingSummary>
      </form>
    </>
  );
}
