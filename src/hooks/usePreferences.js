import { useEffect, useState } from "react";
import { getCity } from "../database/cities.js";

function readSetting(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function usePreferences() {
  const [city, setCity] = useState(() => getCity(readSetting("coworking.city")));
  const [cityError, setCityError] = useState("");
  const [theme, setTheme] = useState(() =>
    readSetting("coworking.theme") === "light" ? "light" : "dark",
  );

  function changeCity(id) {
    const nextCity = getCity(id);
    setCity(nextCity);
    try {
      localStorage.setItem("coworking.city", nextCity.id);
      setCityError("");
    } catch {
      setCityError("Город выбран, но браузер не разрешил сохранить выбор");
    }
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("coworking.theme", theme);
    } catch {
      // Тема останется на странице до перезагрузки.
    }
  }, [theme]);

  return { city, changeCity, cityError, theme, setTheme };
}
