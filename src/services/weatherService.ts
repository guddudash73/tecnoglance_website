/**
 * Live Permission-Based Geolocation & Weather Service (Open-Meteo, zero API key required).
 * Persists granted coordinates, denied state, and cached weather in localStorage.
 * No fallback city is used — if location access is not granted or is denied, no weather renders.
 */

export type WeatherCondition =
  | 'clear'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'heavy_rain'
  | 'storm'
  | 'snow';

export interface SavedLocation {
  lat: number;
  lon: number;
  name: string;
}

export interface WeatherSnapshot {
  condition: WeatherCondition;
  label: string;
  temperatureC: number;
  windKmh: number;
  isDay: boolean;
  cloudCover: number;
  precipitationMm: number;
  weatherCode: number;
  fetchedAt: number;
  location: SavedLocation;
}

const STORAGE_KEY_CACHE = 'tc-weather-cache-v2';
const STORAGE_KEY_LOCATION = 'tc-weather-location-v1';
const STORAGE_KEY_PERMISSION = 'tc-weather-permission-v1';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

export function mapWmoToCondition(
  code: number,
  precipitationMm?: number
): { condition: WeatherCondition; label: string } {
  const precip = typeof precipitationMm === 'number' && Number.isFinite(precipitationMm) ? precipitationMm : null;

  if (code === 0) return { condition: 'clear', label: 'Clear sky' };
  if (code === 1) return { condition: 'clear', label: 'Mostly clear' };
  if (code === 2) return { condition: 'cloudy', label: 'Partly cloudy' };
  if (code === 3) return { condition: 'cloudy', label: 'Overcast' };
  if (code === 45 || code === 48) return { condition: 'fog', label: 'Foggy' };

  // Drizzle family (51 light, 53 moderate, 55 dense, 56/57 freezing drizzle)
  if (code >= 51 && code <= 57) {
    if ((code === 55 || code === 57) && precip !== null && precip >= 1.5) {
      return { condition: 'rain', label: 'Light rain' };
    }
    if (code === 51) return { condition: 'drizzle', label: 'Light drizzle' };
    if (code === 55 || code === 57) return { condition: 'drizzle', label: 'Dense drizzle' };
    return { condition: 'drizzle', label: 'Drizzle' };
  }

  // Rain family (61/80 light, 63/81 moderate, 65/67/82 heavy/violent)
  if (code === 61 || code === 80) {
    if (precip !== null && precip > 0 && precip < 0.25) {
      return { condition: 'drizzle', label: 'Light drizzle' };
    }
    return { condition: 'rain', label: code === 80 ? 'Light showers' : 'Light rain' };
  }
  if (code === 63 || code === 81) {
    if (precip !== null && precip >= 4.0) {
      return { condition: 'heavy_rain', label: 'Heavy rain' };
    }
    return { condition: 'rain', label: code === 81 ? 'Moderate showers' : 'Moderate rain' };
  }
  if (code === 65 || code === 66 || code === 67 || code === 82) {
    return { condition: 'heavy_rain', label: code === 82 ? 'Heavy showers' : 'Heavy rain' };
  }

  if (code >= 71 && code <= 77) return { condition: 'snow', label: 'Snow' };
  if (code >= 85 && code <= 86) return { condition: 'snow', label: 'Snow showers' };
  if (code >= 95) return { condition: 'storm', label: 'Thunderstorm' };
  return { condition: 'clear', label: 'Clear' };
}

export function loadSavedPermission(): 'granted' | 'denied' | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PERMISSION);
    if (raw === 'granted' || raw === 'denied') return raw;
  } catch {
    // ignore storage errors
  }
  return null;
}

export function savePermission(status: 'granted' | 'denied'): void {
  try {
    localStorage.setItem(STORAGE_KEY_PERMISSION, status);
  } catch {
    // ignore
  }
}

export function loadSavedLocation(): SavedLocation | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LOCATION);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedLocation;
    if (typeof parsed.lat === 'number' && typeof parsed.lon === 'number' && parsed.name) {
      return parsed;
    }
  } catch {
    // ignore
  }
  return null;
}

export function saveLocation(loc: SavedLocation): void {
  try {
    localStorage.setItem(STORAGE_KEY_LOCATION, JSON.stringify(loc));
  } catch {
    // ignore
  }
}

export function loadCachedWeather(): WeatherSnapshot | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CACHE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WeatherSnapshot;
    if (parsed && typeof parsed.fetchedAt === 'number' && Date.now() - parsed.fetchedAt < CACHE_TTL_MS) {
      return parsed;
    }
  } catch {
    // ignore
  }
  return null;
}

export function saveCachedWeather(snapshot: WeatherSnapshot): void {
  try {
    localStorage.setItem(STORAGE_KEY_CACHE, JSON.stringify(snapshot));
  } catch {
    // ignore
  }
}

async function reverseGeocodeName(lat: number, lon: number): Promise<string> {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat.toFixed(
      4
    )}&longitude=${lon.toFixed(4)}&localityLanguage=en`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const data = (await res.json()) as {
        city?: string;
        locality?: string;
        principalSubdivision?: string;
      };
      const name = data.city || data.locality || data.principalSubdivision;
      if (name) return name;
    }
  } catch {
    // ignore
  }
  return `${lat.toFixed(2)}°${lat >= 0 ? 'N' : 'S'}, ${lon.toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;
}

export async function fetchLiveWeather(location: SavedLocation): Promise<WeatherSnapshot> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${location.lat.toFixed(
    4
  )}&longitude=${location.lon.toFixed(
    4
  )}&current=temperature_2m,weather_code,wind_speed_10m,is_day,precipitation,cloud_cover&timezone=auto`;

  const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
  if (!res.ok) throw new Error(`Weather API error (${res.status})`);
  const data = (await res.json()) as {
    current?: {
      temperature_2m?: number;
      weather_code?: number;
      wind_speed_10m?: number;
      is_day?: number;
      precipitation?: number;
      cloud_cover?: number;
    };
  };

  const c = data.current ?? {};
  const code = Number(c.weather_code ?? 0);
  const precipitationMm = Number(c.precipitation ?? 0);
  const { condition, label } = mapWmoToCondition(code, precipitationMm);

  const snapshot: WeatherSnapshot = {
    condition,
    label,
    temperatureC: Math.round(Number(c.temperature_2m ?? 26)),
    windKmh: Math.round(Number(c.wind_speed_10m ?? 6)),
    isDay: (c.is_day ?? 1) === 1,
    cloudCover: Number(c.cloud_cover ?? 10),
    precipitationMm,
    weatherCode: code,
    fetchedAt: Date.now(),
    location,
  };

  saveCachedWeather(snapshot);
  return snapshot;
}

export function requestBrowserLocation(): Promise<SavedLocation> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const name = await reverseGeocodeName(lat, lon);
        const loc: SavedLocation = { lat, lon, name };
        savePermission('granted');
        saveLocation(loc);
        resolve(loc);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          savePermission('denied');
        }
        reject(new Error(err.message || 'Location permission denied'));
      },
      { enableHighAccuracy: false, timeout: 9000, maximumAge: 600000 }
    );
  });
}
