import Mapbox from "@rnmapbox/maps";

let configuredToken = null;

export const ensureMapboxConfigured = () => {
  const token =
    process.env.EXPO_PUBLIC_MAPBOX_TOKEN ||
    process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN;

  if (!token || configuredToken === token) {
    return;
  }

  Mapbox.setAccessToken(token);
  Mapbox.setTelemetryEnabled(false);
  configuredToken = token;
};
