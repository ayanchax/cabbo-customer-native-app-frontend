import { TRIP_TYPES } from "@/utils/constants";

export type AirportDirection = typeof TRIP_TYPES.AIRPORT_DROPOFF | typeof TRIP_TYPES.AIRPORT_PICKUP;
export const airportDirections: { value: AirportDirection; label: string }[] = [
  { value: TRIP_TYPES.AIRPORT_DROPOFF, label: "To airport" },
  { value: TRIP_TYPES.AIRPORT_PICKUP, label: "From airport" },
];