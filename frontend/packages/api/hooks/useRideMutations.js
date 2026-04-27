import { useMutation } from "@tanstack/react-query";
import {
  createRideRequest,
  acceptRide,
  startRide,
  completeRide,
} from "../ride.api.js";

export const useCreateRide = (options = {}) => {
  const { onSuccess, ...mutationOptions } = options;

  return useMutation({
    mutationFn: createRideRequest,
    ...mutationOptions,
    onSuccess: (data, variables, context) => {
      console.log("Ride searching started!", data);
      onSuccess?.(data, variables, context);
    },
  });
};

export const useAcceptRide = () => {
  return useMutation({
    mutationFn: acceptRide,
    onSuccess: (data) => {
      console.log("You got the ride!", data);
    },
  });
};

export const useStartRide = () => {
  return useMutation({
    mutationFn: ({ rideId, otp }) => startRide(rideId, otp),
  });
};

export const useCompleteRide = () => {
  return useMutation({
    mutationFn: completeRide,
  });
};
