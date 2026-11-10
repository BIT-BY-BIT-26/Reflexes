import { create } from 'zustand';
import { hospitalApi } from '../api/hospitalApi';
import { getCurrentPosition } from '../utils/geoUtils';

export const useHospitalStore = create((set, get) => ({
  allHospitals: [],
  hospitals: [],
  nearbyHospitals: [],
  states: ['All'],
  cities: ['All'],
  selectedState: 'All',
  selectedCity: 'All',
  searchQuery: '',
  loading: false,

  // Nearby Hospitals State
  isNearbyMode: false,
  locating: false,
  userLocation: null, // { lat, lng, locationName }
  nearbyRadius: 50, // default radius 50km
  locationError: null,

  init: async () => {
    set({ loading: true });
    try {
      const [rawStates, allHospitals] = await Promise.all([
        hospitalApi.getStates(),
        hospitalApi.getAllHospitals(),
      ]);

      // Extract all unique states from both API states and hospital documents
      const hospitalStates = (allHospitals || []).map((h) => h.state).filter(Boolean);
      const uniqueStates = Array.from(
        new Set(['All', ...(rawStates || []), ...hospitalStates])
      );

      // Sort states alphabetically, keeping 'All' at index 0
      const sortedStates = [
        'All',
        ...uniqueStates.filter((s) => s !== 'All').sort((a, b) => a.localeCompare(b)),
      ];

      set({
        states: sortedStates,
        allHospitals: allHospitals || [],
        hospitals: allHospitals || [],
        nearbyHospitals: (allHospitals || []).slice(0, 6),
        loading: false,
      });
    } catch (err) {
      console.error('Failed to initialize hospital directory:', err);
      set({ loading: false });
    }
  },

  // Trigger "Hospitals Near Me" using real GPS or chosen coordinates
  fetchNearbyHospitals: async (coords = null, locationName = 'Current Location', radius = 100) => {
    set({ locating: true, locationError: null });

    let lat = coords?.lat;
    let lng = coords?.lng;
    let resolvedName = locationName;

    // If coordinates were not passed directly, fetch from browser GPS
    if (lat == null || lng == null) {
      try {
        const gps = await getCurrentPosition();
        lat = gps.lat;
        lng = gps.lng;
        resolvedName = 'Current GPS Position';
      } catch (err) {
        console.warn('Browser GPS unavailable, falling back to regional cluster (Bhagalpur, Bihar):', err.message);
        // Fallback default coordinates centered around user's registered hospital hub
        lat = 25.2544;
        lng = 87.0439;
        resolvedName = 'Bhagalpur Region (Default)';
        set({ locationError: 'GPS access denied or unavailable. Showing hospitals near Bhagalpur region.' });
      }
    }

    set({ loading: true, locating: false });

    try {
      // Calls backend getHospitals controller with lat, lng, radius ($geoNear)
      const nearbyList = await hospitalApi.getNearbyHospitals(lat, lng, radius);

      set({
        hospitals: nearbyList || [],
        nearbyHospitals: (nearbyList || []).slice(0, 6),
        isNearbyMode: true,
        userLocation: { lat, lng, locationName: resolvedName },
        nearbyRadius: radius,
        selectedState: 'All',
        selectedCity: 'All',
        searchQuery: '',
        loading: false,
      });
    } catch (err) {
      console.error('Failed to fetch nearby hospitals:', err);
      set({ loading: false });
    }
  },

  // Exit Nearby mode and return to standard directory
  clearNearbyMode: async () => {
    set({
      isNearbyMode: false,
      userLocation: null,
      locationError: null,
      hospitals: get().allHospitals || [],
      selectedState: 'All',
      selectedCity: 'All',
      searchQuery: '',
    });
  },

  setState: async (state) => {
    set({
      selectedState: state,
      selectedCity: 'All',
      isNearbyMode: false,
      userLocation: null,
      loading: true,
    });

    try {
      let cities = [];
      if (state !== 'All') {
        const fetchedCities = await hospitalApi.getCities(state);
        const matchingHospCities = get()
          .allHospitals.filter((h) => h.state.toLowerCase() === state.toLowerCase())
          .map((h) => h.city);
        cities = Array.from(new Set([...fetchedCities, ...matchingHospCities])).filter(Boolean);
      }

      const hospitals = await hospitalApi.getHospitals({
        state: state === 'All' ? null : state,
        city: null,
        search: get().searchQuery,
      });

      set({
        cities: ['All', ...cities.sort((a, b) => a.localeCompare(b))],
        hospitals: hospitals || [],
        loading: false,
      });
    } catch {
      set({ loading: false });
    }
  },

  setCity: async (city) => {
    set({
      selectedCity: city,
      isNearbyMode: false,
      userLocation: null,
      loading: true,
    });

    try {
      const hospitals = await hospitalApi.getHospitals({
        state: get().selectedState === 'All' ? null : get().selectedState,
        city: city === 'All' ? null : city,
        search: get().searchQuery,
      });
      set({ hospitals: hospitals || [], loading: false });
    } catch {
      set({ loading: false });
    }
  },

  setSearch: async (query) => {
    set({ searchQuery: query, isNearbyMode: false });
    try {
      const hospitals = await hospitalApi.getHospitals({
        state: get().selectedState === 'All' ? null : get().selectedState,
        city: get().selectedCity === 'All' ? null : get().selectedCity,
        search: query,
      });
      set({ hospitals: hospitals || [] });
    } catch {
      // Ignore
    }
  },

  resetFilters: async () => {
    set({
      selectedState: 'All',
      selectedCity: 'All',
      searchQuery: '',
      isNearbyMode: false,
      userLocation: null,
      locationError: null,
      cities: ['All'],
      hospitals: get().allHospitals || [],
    });
  },
}));
