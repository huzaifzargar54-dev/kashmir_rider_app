import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function VehicleSelector({
  selected,
  onSelect,
  vehicles,
  seatsRequired,
  onIncrement,
  onDecrement,
}) {
  if (!vehicles || vehicles.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.headerText}>Choose your ride</Text>

      {/* 🚙 Vehicle Cards */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {vehicles.map((vehicle) => {
          // 🚨 'selected' is now an object, so we compare the IDs
          const isSelected = selected?.id === vehicle.id;

          return (
            <TouchableOpacity
              key={vehicle.id}
              activeOpacity={0.7}
              // 🚨 Pass the full vehicle object back to the hook so it can check max seats!
              onPress={() => onSelect(vehicle)}
              style={[
                styles.card,
                isSelected ? styles.cardSelected : styles.cardUnselected,
              ]}
            >
              <View
                style={[
                  styles.badge,
                  isSelected ? styles.badgeSelected : styles.badgeUnselected,
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    isSelected
                      ? styles.badgeTextSelected
                      : styles.badgeTextUnselected,
                  ]}
                >
                  {vehicle.shortLabel}
                </Text>
              </View>

              <Text
                style={[
                  styles.name,
                  isSelected ? styles.textSelected : styles.textUnselected,
                ]}
              >
                {vehicle.name}
              </Text>

              <Text style={styles.capacity}>{vehicle.capacityLabel}</Text>
              <Text style={styles.tagline}>{vehicle.tagline}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* 💺 Seats Counter (Themed to match your design!) */}
      {selected && (
        <View style={styles.seatsContainer}>
          <Text style={styles.seatsLabel}>Seats needed:</Text>
          <View style={styles.counter}>
            <TouchableOpacity
              style={[
                styles.countBtn,
                seatsRequired <= 1 && styles.countBtnDisabled,
              ]}
              onPress={onDecrement}
              disabled={seatsRequired <= 1}
            >
              <Text style={styles.countBtnText}>-</Text>
            </TouchableOpacity>

            <Text style={styles.countValue}>{seatsRequired}</Text>

            <TouchableOpacity
              style={[
                styles.countBtn,
                seatsRequired >= selected.seats && styles.countBtnDisabled,
              ]}
              onPress={onIncrement}
              disabled={seatsRequired >= selected.seats}
            >
              <Text style={styles.countBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  headerText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFF7F7",
    marginBottom: 12,
    paddingHorizontal: 5,
  },
  scrollContent: {
    paddingRight: 20,
  },
  card: {
    width: 144,
    paddingVertical: 15,
    paddingHorizontal: 10,
    marginRight: 12,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#22131A",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 2,
  },
  cardUnselected: {
    borderColor: "#3A1F29",
  },
  cardSelected: {
    borderColor: "#F97393",
    backgroundColor: "#301720",
  },
  badge: {
    minWidth: 56,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    marginBottom: 8,
  },
  badgeSelected: {
    backgroundColor: "#F97393",
  },
  badgeUnselected: {
    backgroundColor: "#120B0E",
  },
  badgeText: {
    textAlign: "center",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  badgeTextSelected: {
    color: "#3B0714",
  },
  badgeTextUnselected: {
    color: "#FBCFE8",
  },
  name: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },
  textUnselected: {
    color: "#FFF7F7",
  },
  textSelected: {
    color: "#FBCFE8",
  },
  capacity: {
    fontSize: 11,
    color: "#D8B4B8",
    marginBottom: 4,
  },
  tagline: {
    fontSize: 10,
    color: "#BFA4AD",
    textAlign: "center",
  },

  /* 🚨 NEW: Seat Counter Styles mapped to your color palette */
  seatsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#120B0E", // Match input background
    borderColor: "#472733", // Match input border
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginTop: 15,
    marginHorizontal: 5,
  },
  seatsLabel: {
    color: "#FBCFE8", // Match your label color
    fontSize: 14,
    fontWeight: "600",
  },
  counter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
  },
  countBtn: {
    backgroundColor: "#301720",
    borderWidth: 1,
    borderColor: "#F97393",
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  countBtnDisabled: {
    opacity: 0.3,
    borderColor: "#8B7280",
  },
  countBtnText: {
    color: "#F97393",
    fontSize: 18,
    fontWeight: "bold",
    lineHeight: 20,
  },
  countValue: {
    color: "#FFF7F7",
    fontSize: 18,
    fontWeight: "800",
    width: 14,
    textAlign: "center",
  },
});
