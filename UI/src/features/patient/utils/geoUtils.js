/**
 * Haversine distance formula to calculate great-circle distance between two points in km
 */
export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return null;
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

/**
 * Get current browser GPS location
 */
export function getCurrentPosition(options = {}) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        });
      },
      (err) => {
        reject(err);
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 60000,
        ...options,
      }
    );
  });
}

/**
 * Common regional cluster presets for demo and fallback
 */
export const REGIONAL_PRESETS = [
  { name: 'My Current GPS', lat: null, lng: null },
  { name: 'Bhagalpur, Bihar', lat: 25.2544, lng: 87.0439 },
  { name: 'Jamshedpur, Jharkhand', lat: 22.8426, lng: 86.2157 },
  { name: 'Siliguri, West Bengal', lat: 26.7163, lng: 88.4166 },
  { name: 'Patna, Bihar', lat: 25.5562, lng: 85.0456 },
  { name: 'New Delhi (NCR)', lat: 28.5355, lng: 77.2845 },
];

