import { z } from "zod";

export const updateLocationSchema = z.object({
  body: z.object({
    lat: z.number().min(-90).max(90, "Invalid latitude"),
    lng: z.number().min(-180).max(180, "Invalid longitude"),
  }),
});

export const toggleStatusSchema = z.object({
  body: z.object({
    isOnline: z.boolean({
      required_error: "isOnline status is required",
      invalid_type_error: "isOnline must be a boolean",
    }),
  }),
});
