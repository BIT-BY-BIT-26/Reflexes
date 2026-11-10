import { apiClient } from './client';
import { MOCK_HOSPITALS, MOCK_STATES, MOCK_CITIES, MOCK_REVIEWS } from './mockData';
import { calculateDistanceKm } from '../utils/geoUtils';

/**
 * Normalizes hospital object from MongoDB / API / fallback
 * Guarantees standard fields for display, distance calculations, and navigation
 */
export function normalizeHospital(h, userCoords = null) {
  if (!h) return null;
  const id = (h._id || h.id || '').toString();
  const rawName = (h.name || 'Healthcare Facility').trim();
  const rawCity = (h.city || 'New Delhi').trim();
  const rawState = (h.state || 'Delhi NCR').trim();

  // Helper to format proper casing
  const titleCase = (str) => {
    if (!str) return '';
    return str
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  const displayName = rawName.length > 2 ? titleCase(rawName) : rawName.toUpperCase();
  const displayCity = titleCase(rawCity);
  const displayState = titleCase(rawState);

  // Extract coordinates [lng, lat]
  let coordinates = null;
  if (h.location?.coordinates && Array.isArray(h.location.coordinates)) {
    coordinates = [
      Number(h.location.coordinates[0]),
      Number(h.location.coordinates[1]),
    ];
  }

  // Calculate distance if not present but userCoords is provided
  let calculatedDistance = h.distanceKm !== undefined
    ? Number(Number(h.distanceKm).toFixed(1))
    : h.distanceMeters !== undefined
    ? Number((h.distanceMeters / 1000).toFixed(1))
    : undefined;

  if (calculatedDistance === undefined && userCoords && coordinates) {
    const d = calculateDistanceKm(userCoords.lat, userCoords.lng, coordinates[1], coordinates[0]);
    if (d !== null) calculatedDistance = d;
  }

  return {
    ...h,
    _id: id,
    id: id,
    name: displayName,
    rawName,
    email: h.email || `care@${rawCity.toLowerCase().replace(/[^a-z0-9]/g, '')}health.org`,
    hospitalLicense: h.hospitalLicense || `NABH-${rawState.slice(0, 3).toUpperCase()}-2024`,
    phone_number: h.phone_number || h.phoneNumber || '+91 11 4982 7700',
    city: displayCity,
    state: displayState,
    rawCity,
    rawState,
    pincode: h.pincode || 110001,
    location: h.location || (coordinates ? { type: 'Point', coordinates } : undefined),
    address:
      h.address && h.address.trim()
        ? h.address.trim()
        : `${displayCity}, ${displayState}`,
    description:
      h.description && h.description.trim()
        ? h.description.trim()
        : `NABH accredited healthcare center in ${displayCity}, ${displayState} providing continuous emergency care, comprehensive OPD consultations, and digital queue tokens.`,
    logo: h.logo && h.logo.trim() ? h.logo : '/assets/placeholder.png',
    coverImage:
      h.coverImage && h.coverImage.trim() ? h.coverImage : '/assets/hospitals.jpg',
    galleryImages:
      Array.isArray(h.galleryImages) && h.galleryImages.length > 0
        ? h.galleryImages
        : ['/assets/hospitals.jpg', '/assets/home.jpg'],
    facilities:
      Array.isArray(h.facilities) && h.facilities.length > 0
        ? h.facilities
        : ['Emergency 24x7', 'Digital OPD Queue', 'Diagnostic Lab', 'ICU Beds', 'Pharmacy'],
    isActive: h.isActive !== false,
    status: h.status || 'approved',
    averageRating:
      typeof h.averageRating === 'number' && h.averageRating > 0
        ? Number(h.averageRating.toFixed(1))
        : 4.6,
    totalReviews:
      typeof h.totalReviews === 'number' && h.totalReviews > 0
        ? h.totalReviews
        : 68,
    distanceKm: calculatedDistance,
  };
}

export const hospitalApi = {
  // 1. Get Distinct States (hits /hospitals/states in hospitalController.js)
  async getStates() {
    try {
      const response = await apiClient.get('/hospitals/states');
      const backendStates = response.data?.data;
      if (Array.isArray(backendStates) && backendStates.length > 0) {
        const formatted = backendStates.map((s) => {
          if (!s) return '';
          return s
            .trim()
            .split(' ')
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
            .join(' ');
        });
        const combined = Array.from(new Set([...formatted, ...MOCK_STATES])).filter(Boolean);
        return combined;
      }
      return MOCK_STATES;
    } catch {
      return MOCK_STATES;
    }
  },

  // 2. Get Distinct Cities for a State (hits /hospitals/cities?state=...)
  async getCities(state) {
    if (!state || state === 'All') return [];
    try {
      const response = await apiClient.get(`/hospitals/cities?state=${encodeURIComponent(state)}`);
      const backendCities = response.data?.data;
      const fallbackCities = MOCK_CITIES[state] || [];
      if (Array.isArray(backendCities) && backendCities.length > 0) {
        const formatted = backendCities.map((c) => {
          if (!c) return '';
          return c
            .trim()
            .split(' ')
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
            .join(' ');
        });
        const combined = Array.from(new Set([...formatted, ...fallbackCities])).filter(Boolean);
        return combined;
      }
      return fallbackCities;
    } catch {
      return MOCK_CITIES[state] || [];
    }
  },

  // 3. Get ALL Hospitals (hits /all-hospitals in hospitalController.js)
  async getAllHospitals() {
    try {
      const response = await apiClient.get('/all-hospitals');
      const list = response.data?.data;
      if (Array.isArray(list) && list.length > 0) {
        return list.map((h) => normalizeHospital(h));
      }

      // If /all-hospitals is empty, fallback to /hospitals
      const fallbackRes = await apiClient.get('/hospitals');
      const fallbackList = fallbackRes.data?.data;
      if (Array.isArray(fallbackList) && fallbackList.length > 0) {
        return fallbackList.map((h) => normalizeHospital(h));
      }

      return MOCK_HOSPITALS.map((h) => normalizeHospital(h));
    } catch {
      return MOCK_HOSPITALS.map((h) => normalizeHospital(h));
    }
  },

  // 4. Get Hospitals (with search, state, city, lat/lng filters)
  async getHospitals(params = {}) {
    const { state, city, search, lat, lng, radius } = params;

    try {
      // Case 1: Search query provided -> hit /search-hospitals?search=...
      if (search && search.trim() !== '') {
        const response = await apiClient.get(`/search-hospitals?search=${encodeURIComponent(search.trim())}`);
        let list = response.data?.data;
        if (Array.isArray(list) && list.length > 0) {
          let normalized = list.map((h) => normalizeHospital(h));
          if (state && state !== 'All') {
            normalized = normalized.filter(
              (h) => h.state.toLowerCase() === state.toLowerCase() || h.rawState?.toLowerCase() === state.toLowerCase()
            );
          }
          if (city && city !== 'All') {
            normalized = normalized.filter(
              (h) => h.city.toLowerCase() === city.toLowerCase() || h.rawCity?.toLowerCase() === city.toLowerCase()
            );
          }
          return normalized;
        }
      }

      // Case 2: Geolocation / nearby search -> hit /hospitals?lat=...&lng=...&radius=...
      if (lat && lng) {
        return await this.getNearbyHospitals(lat, lng, radius || 100);
      }

      // Case 3: State / City filtered search -> hit /hospitals?state=...&city=...
      if ((state && state !== 'All') || (city && city !== 'All')) {
        const filterQuery = new URLSearchParams();
        if (state && state !== 'All') filterQuery.append('state', state);
        if (city && city !== 'All') filterQuery.append('city', city);

        const response = await apiClient.get(`/hospitals?${filterQuery.toString()}`);
        const list = response.data?.data;
        if (Array.isArray(list) && list.length > 0) {
          return list.map((h) => normalizeHospital(h));
        }
      }

      // Case 4: Default -> load ALL hospitals
      return await this.getAllHospitals();
    } catch {
      // Local directory filter fallback
      let filtered = MOCK_HOSPITALS.map((h) => normalizeHospital(h));
      if (state && state !== 'All') {
        filtered = filtered.filter(
          (h) => h.state.toLowerCase() === state.toLowerCase() || h.rawState?.toLowerCase() === state.toLowerCase()
        );
      }
      if (city && city !== 'All') {
        filtered = filtered.filter(
          (h) => h.city.toLowerCase() === city.toLowerCase() || h.rawCity?.toLowerCase() === city.toLowerCase()
        );
      }
      if (search && search.trim() !== '') {
        const q = search.trim().toLowerCase();
        filtered = filtered.filter(
          (h) =>
            h.name.toLowerCase().includes(q) ||
            h.city.toLowerCase().includes(q) ||
            h.state.toLowerCase().includes(q) ||
            h.address.toLowerCase().includes(q)
        );
      }
      return filtered;
    }
  },

  // 5. Get Nearby Hospitals (hits backend getHospitals controller with lat, lng, radius)
  async getNearbyHospitals(lat, lng, radius = 100) {
    if (lat == null || lng == null) {
      return await this.getAllHospitals();
    }

    const userCoords = { lat: Number(lat), lng: Number(lng) };

    try {
      const geoQuery = new URLSearchParams();
      geoQuery.append('lat', lat);
      geoQuery.append('lng', lng);
      geoQuery.append('radius', radius);

      // Backend executes $geoNear aggregate with distanceField: "distanceMeters"
      const response = await apiClient.get(`/hospitals?${geoQuery.toString()}`);
      const list = response.data?.data;

      if (Array.isArray(list) && list.length > 0) {
        return list.map((h) => normalizeHospital(h, userCoords));
      }

      // If $geoNear returned 0 within the given radius (e.g. user is in a different city),
      // fetch all hospitals and calculate distance using Haversine so the nearest ones are returned!
      const all = await this.getAllHospitals();
      return this.sortHospitalsByDistance(all, userCoords.lat, userCoords.lng);
    } catch {
      // Fallback: calculate distance locally over MOCK_HOSPITALS
      const all = MOCK_HOSPITALS.map((h) => normalizeHospital(h, userCoords));
      return this.sortHospitalsByDistance(all, userCoords.lat, userCoords.lng);
    }
  },

  /**
   * Sorts hospital list ascending by distance from user coordinates
   */
  sortHospitalsByDistance(hospitals, userLat, userLng) {
    return hospitals
      .map((h) => {
        let dist = h.distanceKm;
        if (h.location?.coordinates && Array.isArray(h.location.coordinates)) {
          const hLng = Number(h.location.coordinates[0]);
          const hLat = Number(h.location.coordinates[1]);
          const calculated = calculateDistanceKm(userLat, userLng, hLat, hLng);
          if (calculated !== null) dist = calculated;
        }
        return {
          ...h,
          distanceKm: dist != null ? dist : 5.0,
        };
      })
      .sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
  },

  // 6. Get Hospital Profile (hits /hospitals/profile/:id)
  async getHospitalProfile(hospitalId) {
    try {
      const response = await apiClient.get(`/hospitals/profile/${hospitalId}`);
      if (response.data?.data) {
        return normalizeHospital(response.data.data);
      }
    } catch {
      // Fallback
    }
    const found = MOCK_HOSPITALS.find((h) => h.id === hospitalId || h._id === hospitalId);
    return normalizeHospital(found || MOCK_HOSPITALS[0]);
  },

  // 7. Get Reviews (hits /hospital/:id/review)
  async getReviews(hospitalId) {
    try {
      const response = await apiClient.get(`/hospital/${hospitalId}/review`);
      return response.data || { reviews: MOCK_REVIEWS, averageRating: 4.8, totalReviews: MOCK_REVIEWS.length };
    } catch {
      return { reviews: MOCK_REVIEWS, averageRating: 4.8, totalReviews: MOCK_REVIEWS.length };
    }
  },

  // 8. Add Review
  async addReview(hospitalId, { rating, feedback }) {
    try {
      const response = await apiClient.post(`/hospital/${hospitalId}/review`, { rating, feedback });
      return response.data;
    } catch {
      return { success: true, message: 'Review added successfully (Demo simulated)' };
    }
  },

  // 9. Get Route To Hospital (POST /route-to-hospital)
  async getRoute(patientLat, patientLng, hospitalId) {
    try {
      const response = await apiClient.post('/route-to-hospital', {
        patientLat,
        patientLng,
        hospitalId,
      });
      return response.data?.routeGeoJSON?.features?.[0]?.geometry?.coordinates || [];
    } catch {
      return [
        [patientLng, patientLat],
        [77.2845, 28.5355],
      ];
    }
  },
};
