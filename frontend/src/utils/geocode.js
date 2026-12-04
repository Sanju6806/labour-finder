// Best-effort geocoding via OpenStreetMap Nominatim (free, low volume only).
// Every caller must cope with a null result: geocoding is a convenience, never a requirement.
const NOMINATIM = 'https://nominatim.openstreetmap.org';

export async function reverseGeocode(lat, lng) {
  try {
    const res = await fetch(`${NOMINATIM}/reverse?format=jsonv2&zoom=14&lat=${lat}&lon=${lng}`, {
      headers: { 'Accept-Language': 'en' },
    });
    if (!res.ok) return null;
    const { address = {} } = await res.json();
    return {
      city: address.city || address.town || address.village || address.state_district || address.county || null,
      area: address.suburb || address.neighbourhood || address.city_district || null,
    };
  } catch {
    return null;
  }
}

export async function forwardGeocode(query) {
  try {
    const res = await fetch(`${NOMINATIM}/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`, {
      headers: { 'Accept-Language': 'en' },
    });
    if (!res.ok) return null;
    const [hit] = await res.json();
    return hit ? { lat: Number(hit.lat), lng: Number(hit.lon) } : null;
  } catch {
    return null;
  }
}
