import React from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useDriverList } from "../features/ride/useDriverList";
import DriverCard from "./DriverCard";

export default function DriverListSheet() {
  const { drivers, hasDrivers } = useDriverList();

  return (
    <View style={styles.container}>
      <Text style={styles.headerText}>Nearby drivers</Text>

      {!hasDrivers ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F97393" />
          <Text style={styles.loadingText}>
            Waiting for nearby drivers to respond...
          </Text>
        </View>
      ) : (
        <FlatList
          data={drivers}
          keyExtractor={(item) => String(item.id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => <DriverCard driver={item} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    maxHeight: 400,
    width: "100%",
  },
  headerText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFF7F7",
    marginBottom: 16,
    paddingHorizontal: 5,
  },
  loadingContainer: {
    paddingVertical: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 12,
    color: "#D8B4B8",
    fontSize: 14,
  },
  listContent: {
    paddingBottom: 20,
  },
});
