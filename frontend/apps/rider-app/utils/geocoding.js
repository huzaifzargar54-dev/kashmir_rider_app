export const getAddressFromCoords = async (lat, lng) => {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=en`, // Added language preference
      {
        headers: {
          // 🚨 CRITICAL: Nominatim requires a User-Agent to prevent spam!
          "User-Agent": "ChinarCabsRiderApp/1.0",
          Accept: "application/json",
        },
      },
    );

    // Safety check in case the API is down
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const data = await res.json();

    // Clean up the address (e.g. "Dal Lake, Srinagar")
    if (data && data.display_name) {
      const parts = data.display_name.split(",");
      return parts.slice(0, 2).join(",").trim(); // Returns top 2 location details
    }
    return "Dropped Pin";
  } catch (err) {
    console.warn("Reverse geocode failed:", err.message || err);
    return "Dropped Pin";
  }
};
