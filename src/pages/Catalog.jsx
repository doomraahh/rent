import React, { useState } from "react";
import SpaceCard from "../components/SpaceCard.jsx";
import { defaultFilters, getFilteredSpaces } from "../utils/catalog.js";
import { spaceTypes } from "../utils/spaceTypes.js";

export default function Catalog({ city }) {
  const [filters, setFilters] = useState(defaultFilters);
  const { search, type, area, min, max, sort } = filters;
  const { areas, list, priceError } = getFilteredSpaces(city.id, filters);
  const showAllTypes = type === "all" && !min && !max;

  function changeFilter(event) {
    const { name, value } = event.target;
    setFilters((previous) => ({ ...previous, [name]: value }));
  }

  function resetFilters() {
    setFilters(defaultFilters);
  }

  return (
    <>
      <h1>Коворкинги</h1>
      <p className="catalog-subheading">
        Коворкинги, кабинеты и переговорные {city.location}
      </p>
      <section className="catalog-filters" aria-label="Фильтры каталога">
        <label className="form__field">
          Название или адрес
          <input
            className="form__control"
            value={search}
            name="search"
            onChange={changeFilter}
            placeholder="Найти коворкинг"
            type="search"
          />
        </label>
        <label className="form__field">
          Район
          <select
            className="form__control"
            value={area}
            name="area"
            onChange={changeFilter}
          >
            <option value="">Все районы</option>
            {areas.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="form__field">
          Пространства
          <select
            className="form__control"
            value={type}
            name="type"
            onChange={changeFilter}
          >
            <option value="all">Все пространства</option>
            {spaceTypes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="catalog-price">
          <legend>Стоимость за час от / до</legend>
          <div className="catalog-price__inputs">
            <input
              className="form__control"
              type="number"
              min="0"
              step="1"
              placeholder="от"
              aria-label="Минимальная стоимость за час"
              value={min}
              name="min"
              onChange={changeFilter}
            />
            <input
              className="form__control"
              type="number"
              min="0"
              step="1"
              placeholder="до"
              aria-label="Максимальная стоимость за час"
              value={max}
              name="max"
              onChange={changeFilter}
            />
          </div>
        </fieldset>
      </section>
      {priceError && (
        <p className="alert" role="alert">
          {priceError}
        </p>
      )}
      <div className="catalog-results">
        <span role="status">Найдено пространств: {list.length}</span>
        <button className="button button--text" onClick={resetFilters}>
          Сбросить фильтры
        </button>
        <label className="form__field catalog-results__sort">
          Сортировка
          <select
            className="form__control catalog-results__select"
            aria-label="Сортировка"
            value={sort}
            name="sort"
            onChange={changeFilter}
          >
            <option value="default">По умолчанию</option>
            <option value="asc">Сначала дешевле</option>
            <option value="desc">Сначала дороже</option>
          </select>
        </label>
      </div>
      {list.length ? (
        <div className="catalog-grid">
          {list.map(({ space, offer }) => (
            <SpaceCard
              key={space.id}
              space={space}
              offer={offer}
              showAllTypes={showAllTypes}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>Подходящих пространств нет</h2>
          <p className="empty-state__description">
            Измените запрос или ограничение цены
          </p>
        </div>
      )}
    </>
  );
}
