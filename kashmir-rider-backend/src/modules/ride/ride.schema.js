import { z } from "zod";

export const discoverRidesSchema = z.object({
  body: z.object({
    pickupLat: z.number().min(-90).max(90, "Invalid latitude"),
    pickupLng: z.number().min(-180).max(180, "Invalid longitude"),
    dropoffText: z.string().min(3, "Please provide a valid drop-off location"),
    seatsRequired: z
      .number()
      .int()
      .min(1)
      .max(6, "E-Rickshaws carry a maximum of 6 passengers"),

    // Default search radius is 3000 meters (3km).
    // The mobile app can increase this to 5000 if no drivers are found.
    radius: z.number().int().min(500).max(10000).default(3000),
  }),
});
