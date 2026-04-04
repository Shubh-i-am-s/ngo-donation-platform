// A simple dictionary to avoid too many API calls for common locations in India
export const LOCATION_CACHE = {
  'Mumbai': { lat: 19.0760, lng: 72.8777 },
  'Delhi': { lat: 28.7041, lng: 77.1025 },
  'Bangalore': { lat: 12.9716, lng: 77.5946 },
  'Chennai': { lat: 13.0827, lng: 80.2707 },
  'Kolkata': { lat: 22.5726, lng: 88.3639 },
  'Pune': { lat: 18.5204, lng: 73.8567 },
  'Hyderabad': { lat: 17.3850, lng: 78.4867 },
};

/**
 * Geocode a location string using Nominatim (OpenStreetMap)
 * @param {string} locationString - The area, city or address to geocode
 * @returns {Promise<{lat: number, lng: number} | null>}
 */
export const geocodeLocation = async (locationString) => {
  if (!locationString) return null;
  
  // Check fast cache first
  const key = Object.keys(LOCATION_CACHE).find(k => 
    locationString.toLowerCase().includes(k.toLowerCase())
  );
  if (key) return LOCATION_CACHE[key];

  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationString)}`);
    const data = await response.json();
    if (data && data.length > 0) {
      return { 
        lat: parseFloat(data[0].lat), 
        lng: parseFloat(data[0].lon) 
      };
    }
  } catch (error) {
    console.error("Geocoding failed for", locationString, error);
  }
  return null;
};
