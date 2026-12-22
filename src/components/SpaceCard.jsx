import React from "react";
import { Link } from "react-router-dom";
import Interior from "./Interior.jsx";
import { money } from "../utils/format.js";
import { typeLabel, seatsLabel } from "../utils/spaceTypes.js";

export default function SpaceCard({ space, offer, showAllTypes }) {
  const bookingPath = `/coworkings/${space.id}?type=${offer.type}`;
  const types = showAllTypes
    ? space.offers.map((item) => typeLabel(item.type)).join(" · ")
    : typeLabel(offer.type);

  return (
    <article className="space-card">
      <div className="space-card__photo">
        <Link to={bookingPath} tabIndex={-1} aria-hidden="true">
          <Interior space={space} />
        </Link>
      </div>
      <div className="space-card__body">
        <p className="space-card__kind">{types}</p>
        <h2 className="space-card__title">
          <Link className="space-card__link" to={bookingPath}>
            {space.name}
          </Link>
        </h2>
        <p className="space-card__address">
          <img src="/icons/map-pin.svg" alt="" width="15" height="20" />
          {space.address} · {space.area}
        </p>
        <div className="amenities">{space.amenities.join(" · ")}</div>
        <div className="space-card__footer">
          <div>
            <strong className="space-card__price">
              {money(offer.price)}
            </strong>
            <span className="meta"> / час</span>
            <p className="meta">{seatsLabel(offer.capacity)}</p>
          </div>
          <Link
            className="button button--outline space-card__choose"
            to={bookingPath}
          >
            Выбрать место
          </Link>
        </div>
      </div>
    </article>
  );
}
