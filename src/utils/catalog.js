import { spaces } from "../database/spaces.js";

export const defaultFilters = {
  search: "",
  type: "all",
  area: "",
  min: "",
  max: "",
  sort: "default",
};

export function getFilteredSpaces(cityId, filters) {
  const { search, type, area, min, max, sort } = filters;
  const query = search.trim().toLowerCase();
  const minPrice = min === "" ? 0 : Number(min);
  const maxPrice = max === "" ? Infinity : Number(max);
  let priceError = "";
  if (minPrice < 0 || maxPrice < 0) {
    priceError = "Стоимость не может быть отрицательной";
  } else if (minPrice > maxPrice) {
    priceError = "Стоимость «от» должна быть не больше стоимости «до»";
  }

  const citySpaces = spaces.filter((space) => space.cityId === cityId);
  const areas = [...new Set(citySpaces.map((space) => space.area))];
  const list = [];
  if (priceError) return { areas, list, priceError };

  for (const space of citySpaces) {
    const address =
      `${space.name} ${space.address} ${space.area}`.toLowerCase();
    if (!address.includes(query) || (area && space.area !== area)) continue;

    // У каждой площадки показываем первый тариф, подходящий под все фильтры.
    const offer = space.offers.find(
      (item) =>
        (type === "all" || item.type === type) &&
        item.price >= minPrice &&
        item.price <= maxPrice,
    );
    if (offer) list.push({ space, offer });
  }
  if (sort === "asc") list.sort((a, b) => a.offer.price - b.offer.price);
  if (sort === "desc") list.sort((a, b) => b.offer.price - a.offer.price);

  return { areas, list, priceError };
}
