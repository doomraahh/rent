import React from "react";
import { typeLabel } from "../utils/spaceTypes.js";
import { formatHour } from "../utils/format.js";
import { startHours, durations } from "../utils/bookingTime.js";

export default function BookingControls({ offers, form, today, schedule, onChange }) {
  const { starts, start, durationOptions, duration } = schedule;

  return (
    <div className="reservation-controls">
      <label className="form__field">
        Пространство
        <select
          className="form__control"
          name="type"
          value={form.type}
          onChange={onChange}
        >
          {offers.map((item) => (
            <option key={item.type} value={item.type}>
              {typeLabel(item.type)}
            </option>
          ))}
        </select>
      </label>
      <label className="form__field">
        Дата
        <input
          className="form__control"
          type="date"
          name="date"
          required
          min={today}
          value={form.date}
          onChange={onChange}
        />
      </label>
      <label className="form__field">
        Начало
        <select
          className="form__control"
          name="start"
          value={start ?? ""}
          onChange={onChange}
        >
          <option value="" disabled>
            {starts.length ? "Выберите время" : "Нет времени"}
          </option>
          {startHours.map((h) => (
            <option key={h} value={h} disabled={!starts.includes(h)}>
              {formatHour(h)}
            </option>
          ))}
        </select>
      </label>
      <label className="form__field">
        Длительность
        <select
          className="form__control"
          name="duration"
          value={duration ?? ""}
          onChange={onChange}
        >
          <option value="" disabled>
            {durationOptions.length
              ? "Выберите длительность"
              : "Нет вариантов"}
          </option>
          {durations.map((h) => (
            <option
              key={h}
              value={h}
              disabled={!durationOptions.includes(h)}
            >
              {h} ч
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
