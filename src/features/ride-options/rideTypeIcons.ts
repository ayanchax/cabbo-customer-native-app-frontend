import { TRIP_TYPES } from "@/utils/constants";
import { CarFront, Plane, Route } from "lucide-react-native";

export const rideTypeIcons = {
  [TRIP_TYPES.AIRPORT_PICKUP]: Plane,
  [TRIP_TYPES.AIRPORT_DROPOFF]: Plane,
  [TRIP_TYPES.LOCAL]: CarFront,
  [TRIP_TYPES.OUTSTATION]: Route,
} as const;
