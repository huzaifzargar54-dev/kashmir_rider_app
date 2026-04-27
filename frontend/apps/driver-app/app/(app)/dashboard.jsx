import React from "react";
import { ActivityIndicator, Text, View, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useDeferredReady } from "@repo/utils";

import { useDriverDashboard } from "../../features/dashboard/useDriverDashboard";
import { useLocationTracker } from "../../features/map/useLocationTracker";

import DriverMapWrapper from "../../components/DriverMapWrapper";
import StatusIndicator from "../../components/StatusIndicator";
import OnlineToggle from "../../components/OnlineToggle";
import NewRideModal from "../../components/NewRideModal";
import ActiveRideSheet from "../../components/ActiveRideSheet";
import RideFinishedModal from "../../components/RideFinishedModal";

export default function DashboardScreen() {
  // 1. Pull live location and potential GPS errors from our tracker
  const { location, errorMsg } = useLocationTracker();

  const mapReady = useDeferredReady(true, 160);

  const {
    isOnline,
    toggleOnlineStatus,
    incomingRide,
    activeRide,
    acceptRide,
    startRide,
    completeRide,
    declineRide,
    showSuccess,
    dismissSuccess,
  } = useDriverDashboard();

  return (
    <View style={styles.container}>
      {mapReady ? (
        // 2. Pass the live location to the Map Wrapper so it can center the camera!
        <DriverMapWrapper
          isOnline={isOnline}
          location={location}
          activeRide={activeRide}
        />
      ) : (
        <View style={styles.mapSkeleton}>
          <ActivityIndicator size="large" color="#38BDF8" />
          <Text style={styles.mapSkeletonTitle}>
            Preparing driver dashboard
          </Text>
          <Text style={styles.mapSkeletonText}>
            Loading the map after the first frame to keep startup smooth.
          </Text>
        </View>
      )}

      <SafeAreaView style={styles.overlayContainer} pointerEvents="box-none">
        <View style={styles.topHeader} pointerEvents="box-none">
          <StatusIndicator isOnline={isOnline} />

          {/* 3. Show a warning if GPS permissions are denied */}
          {errorMsg && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>⚠️ {errorMsg}</Text>
            </View>
          )}
        </View>

        <View style={styles.bottomControls} pointerEvents="box-none">
          {!activeRide && (
            <OnlineToggle isOnline={isOnline} onToggle={toggleOnlineStatus} />
          )}

          {activeRide && (
            <ActiveRideSheet
              activeRide={activeRide}
              onStart={startRide}
              onComplete={completeRide}
            />
          )}
        </View>
      </SafeAreaView>

      <NewRideModal
        visible={!!incomingRide}
        rideData={incomingRide}
        onAccept={acceptRide}
        onDecline={declineRide}
      />

      <RideFinishedModal
        visible={showSuccess}
        earnings={"150"}
        onDismiss={dismissSuccess}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1A1A1A",
  },
  mapSkeleton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    backgroundColor: "#0F172A",
  },
  mapSkeletonTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    marginTop: 18,
    marginBottom: 8,
    textAlign: "center",
  },
  mapSkeletonText: {
    color: "#94A3B8",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },
  overlayContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "space-between",
  },
  topHeader: {
    paddingHorizontal: 20,
    paddingTop: 10,
    alignItems: "center",
  },
  errorBanner: {
    marginTop: 10,
    backgroundColor: "#EF4444",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  errorText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  bottomControls: {
    width: "100%",
  },
});
