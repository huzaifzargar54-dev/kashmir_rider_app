import React, { useCallback, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  FlatList,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useMapLogic } from "../../features/map/useMapLogic";
import { useRideFlow } from "../../features/ride/useRideFlow";
import { useRideRealtime } from "../../features/ride/useRideRealtime";
import { useVehicleSelection } from "../../features/ride/useVehicleSelection";
import { useRideStore } from "../../stores/rideStore";
import { useGeocoding } from "../../features/map/useGeocoding";
import { getAddressFromCoords } from "../../utils/geocoding";

import DriverCard from "../../components/DriverCard";
import DriverListSheet from "../../components/DriverListSheet";
import MapViewWrapper from "../../components/MapViewWrapper";
import VehicleSelector from "../../components/VehicleSelector";
import RideCompletedSheet from "../../components/RideCompletedSheet";

const formatFareEstimate = (priceRange) => {
  if (!priceRange?.min && !priceRange?.max) return null;
  const min = Math.round((priceRange.min ?? 0) / 100);
  const max = Math.round((priceRange.max ?? 0) / 100);
  if (!max || min === max) return `Rs ${min || max}`;
  return `Rs ${min} - Rs ${max}`;
};

export default function RiderHomeScreen() {
  useRideRealtime();

  const { currentLocation, selectPickup, isFetchingLocation, locationError } =
    useMapLogic();
  const { requestRide, cancelRideRequest, isPending, errorMessage } =
    useRideFlow();
  const {
    selectedVehicle,
    selectVehicle,
    vehicleList,
    seatsRequired,
    incrementSeats,
    decrementSeats,
    currentFareEstimate,
  } = useVehicleSelection();
  const { searchAddress, searchResults, setSearchResults } = useGeocoding();

  const driverLocation = useRideStore((state) => state.driverLocation);
  const activeRide = useRideStore((state) => state.activeRide);

  const [activeSearch, setActiveSearch] = useState(null);
  const [cameraFocus, setCameraFocus] = useState(null);

  const pickupText = useRideStore((state) => state.pickupText);
  const setPickupText = useRideStore((state) => state.setPickupText);

  const dropoffText = useRideStore((state) => state.dropoffText);
  const setDropoffText = useRideStore((state) => state.setDropoffText);
  const dropoffLocation = useRideStore((state) => state.dropoffLocation);
  const setDropoffLocation = useRideStore((state) => state.setDropoffLocation);

  const resetAll = useRideStore((state) => state.resetAll);

  const handleSearchChange = (text, type) => {
    setActiveSearch(type);
    if (type === "pickup") {
      setPickupText(text);
    } else {
      setDropoffText(text);
      if (dropoffLocation) setDropoffLocation(null);
    }
    searchAddress(text);
  };

  const handleSelectDestination = useCallback(
    (place) => {
      Keyboard.dismiss();
      const coords = { lat: place.coordinates.lat, lng: place.coordinates.lng };

      setCameraFocus(coords);

      if (activeSearch === "pickup") {
        setPickupText(place.text);
        selectPickup(coords);
      } else if (activeSearch === "dropoff") {
        setDropoffLocation({
          text: place.text,
          address: place.address,
          coords,
        });
      }

      setSearchResults([]);
      setActiveSearch(null);
    },
    [
      activeSearch,
      setDropoffLocation,
      selectPickup,
      setSearchResults,
      setPickupText,
    ],
  );

  const handleMapDrag = useCallback(
    async (coords) => {
      const streetName = await getAddressFromCoords(coords.lat, coords.lng);

      if (activeSearch === "dropoff") {
        setDropoffLocation({ coords, text: streetName, address: streetName });
      } else {
        selectPickup(coords);
        setPickupText(streetName);
      }
    },
    [activeSearch, setDropoffLocation, selectPickup, setPickupText],
  );

  const isSearchingRide = activeRide?.status === "SEARCHING";
  const isDriverAssigned =
    activeRide?.status === "ACCEPTED" || activeRide?.status === "IN_PROGRESS";
  const isCompleted = activeRide?.status === "COMPLETED";
  const isExpired = activeRide?.status === "EXPIRED";

  const fareEstimate = formatFareEstimate(activeRide?.priceRange);

  const statusTitle =
    activeRide?.status === "IN_PROGRESS"
      ? "Your ride is in progress"
      : activeRide?.status === "ACCEPTED"
        ? "Your driver is on the way"
        : activeRide?.status === "COMPLETED"
          ? "Ride completed"
          : "No drivers accepted this request";

  const statusNote =
    activeRide?.status === "IN_PROGRESS"
      ? "Enjoy your ride."
      : activeRide?.status === "ACCEPTED"
        ? "Keep your phone nearby for coordination."
        : activeRide?.message || "You can start a new request anytime.";

  // 🚨 FIXED: ONE Single Return Statement. KeyboardAvoidingView is the absolute ROOT!
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* 🚨 THE TOP HALF: Map (This flex: 1 container will safely shrink when keyboard opens) */}
      <View style={styles.mapHalf}>
        <MapViewWrapper
          initialLocation={currentLocation}
          onLocationSelect={handleMapDrag}
          driverLocation={driverLocation}
          isDriverAssigned={isDriverAssigned}
          cameraFocus={cameraFocus}
        />
      </View>

      {/* 🚨 THE BOTTOM HALF: UI Sheet */}
      <SafeAreaView style={styles.bottomSheetWrapper}>
        <View style={styles.sheetContainer}>
          {(locationError || errorMessage) && (
            <View style={styles.banner}>
              <Text style={styles.bannerText}>
                {locationError || errorMessage}
              </Text>
            </View>
          )}

          {/* 🚀 INITIAL STATE (PLAN RIDE) */}
          {!activeRide && (
            <View style={styles.sheet}>
              {!activeSearch && (
                <Text style={styles.sheetTitle}>Plan your ride</Text>
              )}

              <View style={styles.searchContainer}>
                {/* 📍 PICKUP INPUT */}
                <View style={styles.inputWrapper}>
                  <View style={[styles.dot, { backgroundColor: "#8B7280" }]} />
                  <TextInput
                    style={styles.input}
                    placeholder="Current Location"
                    placeholderTextColor="#999"
                    value={pickupText}
                    onFocus={() => setActiveSearch("pickup")}
                    onChangeText={(text) => handleSearchChange(text, "pickup")}
                  />
                </View>

                {/* 📍 DROPOFF INPUT */}
                <View style={[styles.inputWrapper, { marginTop: 10 }]}>
                  <View
                    style={[styles.square, { backgroundColor: "#F97393" }]}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Where to? (e.g., Dal Lake)"
                    placeholderTextColor="#999"
                    value={dropoffText}
                    onFocus={() => setActiveSearch("dropoff")}
                    onChangeText={(text) => handleSearchChange(text, "dropoff")}
                  />
                </View>
              </View>

              {/* 🚨 Conditionally Render the List OR the Vehicles */}
              {activeSearch ? (
                <View style={styles.inlineListContainer}>
                  {searchResults.length > 0 ? (
                    <FlatList
                      data={searchResults}
                      keyExtractor={(item) => item.id}
                      keyboardShouldPersistTaps="handled"
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          style={styles.dropdownItem}
                          onPress={() => handleSelectDestination(item)}
                        >
                          <Text style={styles.dropdownItemTitle}>
                            {item.text}
                          </Text>
                          <Text
                            style={styles.dropdownItemAddress}
                            numberOfLines={1}
                          >
                            {item.address}
                          </Text>
                        </TouchableOpacity>
                      )}
                    />
                  ) : (
                    <Text style={styles.helperCentered}>
                      Type an address to search
                    </Text>
                  )}
                  <TouchableOpacity
                    style={styles.cancelSearchBtn}
                    onPress={() => {
                      Keyboard.dismiss();
                      setActiveSearch(null);
                      setSearchResults([]);
                    }}
                  >
                    <Text style={styles.cancelSearchText}>Close Search</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  <Text style={styles.helper}>
                    {isFetchingLocation
                      ? "Getting your location..."
                      : currentLocation
                        ? "Move map to adjust pickup"
                        : "Waiting for location permission"}
                  </Text>

                  <VehicleSelector
                    selected={selectedVehicle}
                    onSelect={selectVehicle}
                    vehicles={vehicleList}
                    seatsRequired={seatsRequired}
                    onIncrement={incrementSeats}
                    onDecrement={decrementSeats}
                  />

                  <TouchableOpacity
                    style={[
                      styles.button,
                      (!currentLocation || !dropoffLocation || isPending) &&
                        styles.disabled,
                    ]}
                    disabled={!currentLocation || !dropoffLocation || isPending}
                    onPress={() => requestRide(seatsRequired)}
                  >
                    <Text style={styles.buttonText}>
                      {isPending
                        ? "Searching..."
                        : currentFareEstimate
                          ? `Request ${selectedVehicle?.name || "Ride"} (₹${currentFareEstimate.min} - ₹${currentFareEstimate.max})`
                          : "Request Ride"}
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          )}

          {/* 🔍 SEARCHING STATE */}
          {isSearchingRide && (
            <View style={styles.sheet}>
              <Text style={styles.sheetTitle}>Searching drivers...</Text>
              <DriverListSheet />

              <Text style={styles.helperTextCentered}>
                We are alerting the nearest drivers to your location. This
                usually takes 10-15 seconds.
              </Text>
              <TouchableOpacity
                style={styles.secondary}
                onPress={cancelRideRequest}
              >
                <Text style={styles.secondaryText}>Cancel Request</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* 🚗 DRIVER FOUND STATE */}
          {isDriverAssigned && (
            <View style={styles.sheet}>
              <Text style={styles.sheetTitle}>{statusTitle}</Text>
              <Text style={styles.helper}>{statusNote}</Text>

              {activeRide?.status === "ACCEPTED" && activeRide?.otp && (
                <View style={styles.otpContainer}>
                  <Text style={styles.otpLabel}>GIVE THIS PIN TO DRIVER:</Text>
                  <Text style={styles.otpValue}>{activeRide.otp}</Text>
                </View>
              )}

              <DriverCard driver={activeRide?.driverDetails} />

              {fareEstimate && (
                <Text style={styles.fare}>Estimated Fare: {fareEstimate}</Text>
              )}
            </View>
          )}

          {/* ✅ COMPLETED STATE */}
          {isCompleted && (
            <RideCompletedSheet activeRide={activeRide} onDone={resetAll} />
          )}

          {/* ❌ EXPIRED OR CANCELLED STATE */}
          {isExpired && (
            <View style={styles.sheet}>
              <Text style={styles.sheetTitle}>Ride Cancelled</Text>
              <Text style={styles.helper}>
                {activeRide?.message ||
                  "The ride request has ended. Please try booking again."}
              </Text>
              <TouchableOpacity style={styles.button} onPress={resetAll}>
                <Text style={styles.buttonText}>Book Another Ride</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  // 🚨 FIXED: Strict vertical stack layout
  container: { flex: 1, backgroundColor: "#000" },
  mapHalf: { flex: 1 },
  bottomSheetWrapper: { backgroundColor: "#000", flexShrink: 0 },
  sheetContainer: {
    padding: 16,
    paddingBottom: Platform.OS === "ios" ? 20 : 16,
  },

  banner: {
    backgroundColor: "#330000",
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
  },
  bannerText: { color: "#fff" },
  sheet: { backgroundColor: "#111", padding: 20, borderRadius: 20 },
  sheetTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },
  searchContainer: { marginBottom: 10 },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#222",
    borderRadius: 12,
    paddingHorizontal: 15,
  },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 15 },
  square: { width: 8, height: 8, marginRight: 15 },
  input: { flex: 1, paddingVertical: 14, color: "#fff", fontSize: 16 },
  helper: { color: "#aaa", marginVertical: 10 },
  helperCentered: { color: "#666", textAlign: "center", paddingVertical: 20 },
  helperTextCentered: { color: "#888", textAlign: "center", marginBottom: 15 },
  button: {
    backgroundColor: "#ff3366",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  disabled: { opacity: 0.5 },
  secondary: {
    marginTop: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: "#555",
    borderRadius: 10,
    alignItems: "center",
  },
  secondaryText: { color: "#fff" },
  fare: {
    color: "#fff",
    marginTop: 15,
    fontWeight: "bold",
    fontSize: 16,
    textAlign: "center",
  },
  inlineListContainer: { maxHeight: 250, marginTop: 10 },
  dropdownItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  dropdownItemTitle: { color: "#fff", fontSize: 16, fontWeight: "600" },
  dropdownItemAddress: { color: "#888", fontSize: 12, marginTop: 4 },
  cancelSearchBtn: {
    marginTop: 15,
    padding: 12,
    backgroundColor: "#333",
    borderRadius: 10,
    alignItems: "center",
  },
  cancelSearchText: { color: "#fff", fontWeight: "bold" },
  otpContainer: {
    backgroundColor: "#222",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ff3366",
  },
  otpLabel: {
    color: "#aaa",
    fontSize: 12,
    fontWeight: "bold",
    textTransform: "uppercase",
    marginBottom: 5,
  },
  otpValue: {
    color: "#ff3366",
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: 8,
  },
});
