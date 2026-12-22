import React from "react";
import Interior from "./Interior.jsx";
import { typeLabel } from "../utils/spaceTypes.js";
import { money, formatDate, formatTimeRange, isValidDate } from "../utils/format.js";

export default function BookingSummary({ space, city, offer, draft, total, children }) {
  const { date, start, duration, seatId } = draft;
  const validInterval = total !== null;

  return (
    <aside className="reservation-summary" aria-label="Сводка бронирования">
      <Interior space={space} />
      <h2>{space.name}</h2>
      <p className="meta">
        {space.address} · {city.name}
      </p>
      <dl className="reservation-facts">
        <div>
          <dt>Дата</dt>
          <dd>
            {isValidDate(date) ? formatDate(date) : "Не выбрана"}
          </dd>
        </div>
        <div>
          <dt>Время</dt>
          <dd>
            {validInterval
              ? formatTimeRange(start, duration)
              : "Не выбрано"}
          </dd>
        </div>
        <div>
          <dt>{typeLabel(offer.type)}</dt>
          <dd>{seatId ? `№ ${seatId}` : "Не выбрано"}</dd>
        </div>
        <div>
          <dt>Тариф</dt>
          <dd>{money(offer.price)} / час</dd>
        </div>
      </dl>
      <div className="booking-total">
        <span>
          {validInterval ? `Итого за ${duration} ч` : "Итого"}
        </span>
        <strong className="booking-total__value">
          {validInterval ? money(total) : "—"}
        </strong>
      </div>
      {children}
    </aside>
  );
}
