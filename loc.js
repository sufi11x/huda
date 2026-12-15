// Location: live GPS when allowed; a chosen city otherwise. Everything stays on the phone.
import * as Location from 'expo-location';
import { Linking, Platform } from 'react-native';

export async function permission() {
  try {
    const p = await Location.getForegroundPermissionsAsync();
    return { granted: p.granted, canAsk: p.canAskAgain !== false };
  } catch (e) {
    return { granted: false, canAsk: true };
  }
}

export async function ask() {
  try {
    const p = await Location.requestForegroundPermissionsAsync();
    return { granted: p.granted, canAsk: p.canAskAgain !== false };
  } catch (e) {
    return { granted: false, canAsk: false };
  }
}

export async function servicesOn() {
  try {
    return await Location.hasServicesEnabledAsync();
  } catch (e) {
    return true;
  }
}

export const openAppSettings = () => Linking.openSettings().catch(() => {});
export const openLocationSettings = () =>
  Platform.OS === 'android'
    ? Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS').catch(() => Linking.openSettings())
    : Linking.openSettings();

// Current position + place name. Balanced accuracy is plenty for prayer times (a few km).
export async function locate() {
  let pos = null;
  try {
    pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  } catch (e) {
    pos = await Location.getLastKnownPositionAsync().catch(() => null);
  }
  if (!pos) throw new Error('Could not get your location. Make sure location is on and try again.');
  const { latitude: lat, longitude: lng } = pos.coords;
  let city = '', country = '', cc = '';
  try {
    const [g] = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
    if (g) {
      city = g.city || g.subregion || g.district || g.region || '';
      country = g.country || '';
      cc = g.isoCountryCode || '';
    }
  } catch (e) {}
  if (!cc) {
    // Geocoder unavailable (offline or no Play Services): borrow the country from the nearest known city,
    // so the right calculation method and suggested madhab are still picked.
    let best = null;
    for (const c of CITIES) {
      const d = distanceKm({ lat, lng }, c);
      if (!best || d < best.d) best = { c, d };
    }
    if (best && best.d < 600) {
      cc = best.c.cc;
      country = country || best.c.country;
      if (!city && best.d < 40) city = best.c.city;
    }
  }
  return { lat, lng, city, country, cc, at: Date.now(), source: 'gps' };
}

export function distanceKm(a, b) {
  if (!a || !b) return Infinity;
  const R = 6371, r = (x) => (x * Math.PI) / 180;
  const dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Fallback list for people who keep location off (plus a search box using the phone's geocoder).
export const CITIES = [
  ['Makkah', 'Saudi Arabia', 'SA', 21.4225, 39.8262, 'Asia/Riyadh'],
  ['Madinah', 'Saudi Arabia', 'SA', 24.4672, 39.6112, 'Asia/Riyadh'],
  ['Riyadh', 'Saudi Arabia', 'SA', 24.7136, 46.6753, 'Asia/Riyadh'],
  ['Jeddah', 'Saudi Arabia', 'SA', 21.4858, 39.1925, 'Asia/Riyadh'],
  ['Dubai', 'United Arab Emirates', 'AE', 25.2048, 55.2708, 'Asia/Dubai'],
  ['Abu Dhabi', 'United Arab Emirates', 'AE', 24.4539, 54.3773, 'Asia/Dubai'],
  ['Doha', 'Qatar', 'QA', 25.2854, 51.531, 'Asia/Qatar'],
  ['Kuwait City', 'Kuwait', 'KW', 29.3759, 47.9774, 'Asia/Kuwait'],
  ['Manama', 'Bahrain', 'BH', 26.2285, 50.586, 'Asia/Bahrain'],
  ['Muscat', 'Oman', 'OM', 23.588, 58.3829, 'Asia/Muscat'],
  ["Sana'a", 'Yemen', 'YE', 15.3694, 44.191, 'Asia/Aden'],
  ['Amman', 'Jordan', 'JO', 31.9539, 35.9106, 'Asia/Amman'],
  ['Jerusalem', 'Palestine', 'PS', 31.7683, 35.2137, 'Asia/Jerusalem'],
  ['Gaza', 'Palestine', 'PS', 31.5017, 34.4668, 'Asia/Gaza'],
  ['Beirut', 'Lebanon', 'LB', 33.8938, 35.5018, 'Asia/Beirut'],
  ['Damascus', 'Syria', 'SY', 33.5138, 36.2765, 'Asia/Damascus'],
  ['Baghdad', 'Iraq', 'IQ', 33.3152, 44.3661, 'Asia/Baghdad'],
  ['Cairo', 'Egypt', 'EG', 30.0444, 31.2357, 'Africa/Cairo'],
  ['Alexandria', 'Egypt', 'EG', 31.2001, 29.9187, 'Africa/Cairo'],
  ['Khartoum', 'Sudan', 'SD', 15.5007, 32.5599, 'Africa/Khartoum'],
  ['Tripoli', 'Libya', 'LY', 32.8872, 13.1913, 'Africa/Tripoli'],
  ['Tunis', 'Tunisia', 'TN', 36.8065, 10.1815, 'Africa/Tunis'],
  ['Algiers', 'Algeria', 'DZ', 36.7538, 3.0588, 'Africa/Algiers'],
  ['Casablanca', 'Morocco', 'MA', 33.5731, -7.5898, 'Africa/Casablanca'],
  ['Rabat', 'Morocco', 'MA', 34.0209, -6.8416, 'Africa/Casablanca'],
  ['Lagos', 'Nigeria', 'NG', 6.5244, 3.3792, 'Africa/Lagos'],
  ['Kano', 'Nigeria', 'NG', 12.0022, 8.592, 'Africa/Lagos'],
  ['Dakar', 'Senegal', 'SN', 14.7167, -17.4677, 'Africa/Dakar'],
  ['Mogadishu', 'Somalia', 'SO', 2.0469, 45.3182, 'Africa/Mogadishu'],
  ['Nairobi', 'Kenya', 'KE', -1.2921, 36.8219, 'Africa/Nairobi'],
  ['Dar es Salaam', 'Tanzania', 'TZ', -6.7924, 39.2083, 'Africa/Dar_es_Salaam'],
  ['Addis Ababa', 'Ethiopia', 'ET', 9.03, 38.74, 'Africa/Addis_Ababa'],
  ['Johannesburg', 'South Africa', 'ZA', -26.2041, 28.0473, 'Africa/Johannesburg'],
  ['Cape Town', 'South Africa', 'ZA', -33.9249, 18.4241, 'Africa/Johannesburg'],
  ['Istanbul', 'Turkey', 'TR', 41.0082, 28.9784, 'Europe/Istanbul'],
  ['Ankara', 'Turkey', 'TR', 39.9334, 32.8597, 'Europe/Istanbul'],
  ['Baku', 'Azerbaijan', 'AZ', 40.4093, 49.8671, 'Asia/Baku'],
  ['Tehran', 'Iran', 'IR', 35.6892, 51.389, 'Asia/Tehran'],
  ['Kabul', 'Afghanistan', 'AF', 34.5553, 69.2075, 'Asia/Kabul'],
  ['Tashkent', 'Uzbekistan', 'UZ', 41.2995, 69.2401, 'Asia/Tashkent'],
  ['Almaty', 'Kazakhstan', 'KZ', 43.222, 76.8512, 'Asia/Almaty'],
  ['Karachi', 'Pakistan', 'PK', 24.8607, 67.0011, 'Asia/Karachi'],
  ['Lahore', 'Pakistan', 'PK', 31.5204, 74.3587, 'Asia/Karachi'],
  ['Islamabad', 'Pakistan', 'PK', 33.6844, 73.0479, 'Asia/Karachi'],
  ['Peshawar', 'Pakistan', 'PK', 34.0151, 71.5249, 'Asia/Karachi'],
  ['Quetta', 'Pakistan', 'PK', 30.1798, 66.975, 'Asia/Karachi'],
  ['Delhi', 'India', 'IN', 28.6139, 77.209, 'Asia/Kolkata'],
  ['Mumbai', 'India', 'IN', 19.076, 72.8777, 'Asia/Kolkata'],
  ['Hyderabad', 'India', 'IN', 17.385, 78.4867, 'Asia/Kolkata'],
  ['Srinagar', 'India', 'IN', 34.0837, 74.7973, 'Asia/Kolkata'],
  ['Dhaka', 'Bangladesh', 'BD', 23.8103, 90.4125, 'Asia/Dhaka'],
  ['Chittagong', 'Bangladesh', 'BD', 22.3569, 91.7832, 'Asia/Dhaka'],
  ['Colombo', 'Sri Lanka', 'LK', 6.9271, 79.8612, 'Asia/Colombo'],
  ['Malé', 'Maldives', 'MV', 4.1755, 73.5093, 'Indian/Maldives'],
  ['Kuala Lumpur', 'Malaysia', 'MY', 3.139, 101.6869, 'Asia/Kuala_Lumpur'],
  ['Singapore', 'Singapore', 'SG', 1.3521, 103.8198, 'Asia/Singapore'],
  ['Jakarta', 'Indonesia', 'ID', -6.2088, 106.8456, 'Asia/Jakarta'],
  ['Surabaya', 'Indonesia', 'ID', -7.2575, 112.7521, 'Asia/Jakarta'],
  ['Bandar Seri Begawan', 'Brunei', 'BN', 4.9031, 114.9398, 'Asia/Brunei'],
  ['Manila', 'Philippines', 'PH', 14.5995, 120.9842, 'Asia/Manila'],
  ['Beijing', 'China', 'CN', 39.9042, 116.4074, 'Asia/Shanghai'],
  ['Tokyo', 'Japan', 'JP', 35.6762, 139.6503, 'Asia/Tokyo'],
  ['Seoul', 'South Korea', 'KR', 37.5665, 126.978, 'Asia/Seoul'],
  ['Sydney', 'Australia', 'AU', -33.8688, 151.2093, 'Australia/Sydney'],
  ['Melbourne', 'Australia', 'AU', -37.8136, 144.9631, 'Australia/Melbourne'],
  ['Auckland', 'New Zealand', 'NZ', -36.8485, 174.7633, 'Pacific/Auckland'],
  ['London', 'United Kingdom', 'GB', 51.5072, -0.1276, 'Europe/London'],
  ['Birmingham', 'United Kingdom', 'GB', 52.4862, -1.8904, 'Europe/London'],
  ['Manchester', 'United Kingdom', 'GB', 53.4808, -2.2426, 'Europe/London'],
  ['Glasgow', 'United Kingdom', 'GB', 55.8642, -4.2518, 'Europe/London'],
  ['Dublin', 'Ireland', 'IE', 53.3498, -6.2603, 'Europe/Dublin'],
  ['Paris', 'France', 'FR', 48.8566, 2.3522, 'Europe/Paris'],
  ['Marseille', 'France', 'FR', 43.2965, 5.3698, 'Europe/Paris'],
  ['Brussels', 'Belgium', 'BE', 50.8503, 4.3517, 'Europe/Brussels'],
  ['Amsterdam', 'Netherlands', 'NL', 52.3676, 4.9041, 'Europe/Amsterdam'],
  ['Berlin', 'Germany', 'DE', 52.52, 13.405, 'Europe/Berlin'],
  ['Frankfurt', 'Germany', 'DE', 50.1109, 8.6821, 'Europe/Berlin'],
  ['Vienna', 'Austria', 'AT', 48.2082, 16.3738, 'Europe/Vienna'],
  ['Zurich', 'Switzerland', 'CH', 47.3769, 8.5417, 'Europe/Zurich'],
  ['Madrid', 'Spain', 'ES', 40.4168, -3.7038, 'Europe/Madrid'],
  ['Barcelona', 'Spain', 'ES', 41.3874, 2.1686, 'Europe/Madrid'],
  ['Rome', 'Italy', 'IT', 41.9028, 12.4964, 'Europe/Rome'],
  ['Stockholm', 'Sweden', 'SE', 59.3293, 18.0686, 'Europe/Stockholm'],
  ['Oslo', 'Norway', 'NO', 59.9139, 10.7522, 'Europe/Oslo'],
  ['Copenhagen', 'Denmark', 'DK', 55.6761, 12.5683, 'Europe/Copenhagen'],
  ['Sarajevo', 'Bosnia and Herzegovina', 'BA', 43.8563, 18.4131, 'Europe/Sarajevo'],
  ['Tirana', 'Albania', 'AL', 41.3275, 19.8187, 'Europe/Tirane'],
  ['Moscow', 'Russia', 'RU', 55.7558, 37.6173, 'Europe/Moscow'],
  ['Kazan', 'Russia', 'RU', 55.7963, 49.1088, 'Europe/Moscow'],
  ['New York', 'United States', 'US', 40.7128, -74.006, 'America/New_York'],
  ['Washington', 'United States', 'US', 38.9072, -77.0369, 'America/New_York'],
  ['Chicago', 'United States', 'US', 41.8781, -87.6298, 'America/Chicago'],
  ['Houston', 'United States', 'US', 29.7604, -95.3698, 'America/Chicago'],
  ['Dallas', 'United States', 'US', 32.7767, -96.797, 'America/Chicago'],
  ['Detroit', 'United States', 'US', 42.3314, -83.0458, 'America/Detroit'],
  ['Los Angeles', 'United States', 'US', 34.0522, -118.2437, 'America/Los_Angeles'],
  ['San Francisco', 'United States', 'US', 37.7749, -122.4194, 'America/Los_Angeles'],
  ['Toronto', 'Canada', 'CA', 43.6532, -79.3832, 'America/Toronto'],
  ['Montreal', 'Canada', 'CA', 45.5017, -73.5673, 'America/Toronto'],
  ['Vancouver', 'Canada', 'CA', 49.2827, -123.1207, 'America/Vancouver'],
  ['Mexico City', 'Mexico', 'MX', 19.4326, -99.1332, 'America/Mexico_City'],
  ['São Paulo', 'Brazil', 'BR', -23.5505, -46.6333, 'America/Sao_Paulo'],
  ['Buenos Aires', 'Argentina', 'AR', -34.6037, -58.3816, 'America/Argentina/Buenos_Aires'],
].map(([city, country, cc, lat, lng, tz]) => ({ city, country, cc, lat, lng, tz }));

// Search the phone's geocoder for any city name (needs internet on most phones).
export async function searchPlace(q) {
  const res = await Location.geocodeAsync(q);
  const out = [];
  for (const r of res.slice(0, 5)) {
    let city = q, country = '', cc = '';
    try {
      const [g] = await Location.reverseGeocodeAsync({ latitude: r.latitude, longitude: r.longitude });
      if (g) (city = g.city || g.subregion || g.region || q), (country = g.country || ''), (cc = g.isoCountryCode || '');
    } catch (e) {}
    out.push({ city, country, cc, lat: r.latitude, lng: r.longitude, tz: null });
  }
  return out;
}
