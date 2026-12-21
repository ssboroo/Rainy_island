const cityClock = document.getElementById("city-clock");
const cityDate = document.getElementById("city-date");
const cityWeather = document.getElementById("city-weather");
const ubTimeZone = "Asia/Ulaanbaatar";
const timeFormat = new Intl.DateTimeFormat("en-GB", {timeZone: ubTimeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23"});
const dateFormat = new Intl.DateTimeFormat("en-CA", { timeZone: ubTimeZone, year: "numeric", month: "2-digit", day: "2-digit" });
function updateCityClock() {
  const now = new Date();
  if (cityClock) {
    cityClock.textContent = timeFormat.format(now);
    cityClock.dateTime = now.toISOString();
  }
  if (cityDate) cityDate.textContent = dateFormat.format(now);
}
async function readWeather() {
  try {
    const response = await fetch("/api/city-weather", { signal: AbortSignal.timeout(12000) });
    if (response.ok) return response.json();
  } catch {
    // Try the public forecast directly if server networking is unavailable.
  }
  const query = new URLSearchParams({ latitude: "47.9184", longitude: "106.9177", current: "temperature_2m,weather_code" });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, {
    credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error("Weather unavailable");
  const { current } = await response.json();
  return { temperature: current?.temperature_2m, code: current?.weather_code };
}
async function updateCityWeather() {
  if (!cityWeather || document.hidden) return;
  try {
    const { temperature, code } = await readWeather();
    if (!Number.isFinite(temperature)) throw new Error("Weather unavailable");
    const condition = code >= 95 ? "Аянга" : (code >= 71 && code <= 77) || (code >= 85 && code <= 86) ? "Цастай"
      : code >= 51 ? "Бороотой" : code >= 45 ? "Манантай" : code >= 2 ? "Үүлтэй" : "Цэлмэг";
    cityWeather.textContent = `${Math.round(temperature)}°C${code >= 0 ? ` · ${condition}` : ""}`;
  } catch {
    cityWeather.textContent = "Цаг агаар түр алга";
  }
}
if (cityClock && !new URLSearchParams(location.search).has("og")) {
  updateCityClock();
  void updateCityWeather();
  setInterval(updateCityClock, 1000);
  setInterval(updateCityWeather, 300_000);
}
