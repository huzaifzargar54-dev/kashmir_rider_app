import { useState } from "react";

// Replace with your actual Mapbox public token
const MAPBOX_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN;

// Bounding box for Kashmir (roughly) to restrict search results [minLng, minLat, maxLng, maxLat]
const KASHMIR_BBOX = "74.0,33.5,75.5,34.5";

export const useGeocoding = () => {
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const searchAddress = async (query) => {
    if (!query || query.length < 3) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      // 🚨 Mapbox Geocoding API
      const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&bbox=${KASHMIR_BBOX}&autocomplete=true&limit=5`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.features) {
        // Map the raw data into a clean array for your UI
        const formattedResults = data.features.map((feature) => ({
          id: feature.id,
          text: feature.text, // e.g., "Lal Chowk"
          address: feature.place_name, // e.g., "Lal Chowk, Srinagar, Jammu and Kashmir"
          coordinates: {
            lng: feature.center[0],
            lat: feature.center[1],
          },
        }));
        setSearchResults(formattedResults);
      }
    } catch (error) {
      console.error("Geocoding error:", error);
    } finally {
      setIsSearching(false);
    }
  };

  return { searchAddress, searchResults, isSearching, setSearchResults };
};
