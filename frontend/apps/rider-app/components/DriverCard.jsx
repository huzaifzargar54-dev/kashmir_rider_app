import React from "react";
import { StyleSheet, Text, View } from "react-native";
import CallButton from "./CallButton";

const VEHICLE_LABELS = {
  E_RICKSHAW: "E-Rickshaw",
  E_AUTO: "E-Auto",
  AUTO: "Auto",
};

const getInitials = (name) => {
  if (!name) {
    return "KD";
  }

  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
};

const getDistanceLabel = (driver) => {
  const distanceMeters =
    driver?.distance ??
    driver?.distanceMeters ??
    driver?.distance_meters ??
    driver?.distance_to_pickup ??
    null;

  if (!distanceMeters && distanceMeters !== 0) {
    return "Nearest available driver";
  }

  const distanceKm = distanceMeters / 1000;

  if (distanceKm < 1) {
    return `${Math.round(distanceMeters)} m away`;
  }

  return `${distanceKm.toFixed(1)} km away`;
};

export default function DriverCard({ driver }) {
  if (!driver) {
    return null;
  }

  const name = driver.driverName || driver.name || "Nearby driver";
  const rating = driver.rating ? Number(driver.rating).toFixed(1) : null;
  const vehicleType =
    VEHICLE_LABELS[driver.vehicleType] || driver.vehicleType || "Assigned ride";
  const vehicleNumber = driver.vehicleNumber || "Allocating vehicle";
  const phone = driver.phone || driver.phoneNumber || null;
  const distanceLabel = getDistanceLabel(driver);

  return (
    <View style={styles.card}>
      <View style={styles.avatarContainer}>
        <Text style={styles.avatarText}>{getInitials(name)}</Text>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.driverName}>
          {name}
          {rating ? <Text style={styles.rating}>  Rating {rating}</Text> : null}
        </Text>

        <Text style={styles.vehicleType}>{vehicleType}</Text>

        <View style={styles.plateContainer}>
          <Text style={styles.licensePlate}>{vehicleNumber}</Text>
        </View>

        <Text style={styles.distanceText}>{distanceLabel}</Text>
      </View>

      <View style={styles.actionContainer}>
        <CallButton phone={phone} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#1C1116",
    padding: 16,
    marginBottom: 12,
    borderRadius: 16,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#39212B",
    alignItems: "center",
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#311924",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FFF7F7",
  },
  infoContainer: {
    flex: 1,
  },
  driverName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFF7F7",
    marginBottom: 4,
  },
  rating: {
    fontSize: 13,
    color: "#FBCFE8",
    fontWeight: "600",
  },
  vehicleType: {
    fontSize: 13,
    color: "#D8B4B8",
    marginBottom: 4,
  },
  plateContainer: {
    backgroundColor: "#120B0E",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginBottom: 6,
    borderWidth: 1,
    borderColor: "#472733",
  },
  licensePlate: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#FFF7F7",
    letterSpacing: 1,
  },
  distanceText: {
    fontSize: 12,
    color: "#F97393",
    fontWeight: "600",
  },
  actionContainer: {
    paddingLeft: 10,
  },
});
