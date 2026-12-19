import { EXPO_ROUTES, TRIP_TYPES } from "@/utils/constants";
import { type Href } from "expo-router";
import { CarFront, Plane, Route } from "lucide-react-native";


export const rideTypeIcons = {
  [TRIP_TYPES.AIRPORT_PICKUP]: Plane,
  [TRIP_TYPES.AIRPORT_DROPOFF]: Plane,
  [TRIP_TYPES.LOCAL]: CarFront,
  [TRIP_TYPES.OUTSTATION]: Route,
} as const;


export type TripType = (typeof TRIP_TYPES)[keyof typeof TRIP_TYPES];
export const RIDE_TYPE_ROUTES: Partial<Record<TripType, Href>> = {
  [TRIP_TYPES.AIRPORT_PICKUP]: EXPO_ROUTES.AIRPORT,
  [TRIP_TYPES.AIRPORT_DROPOFF]: EXPO_ROUTES.AIRPORT,
};
export const enabledRideTypes = Object.keys(RIDE_TYPE_ROUTES);
