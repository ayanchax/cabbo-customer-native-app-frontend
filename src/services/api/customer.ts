import { api } from "@/services/api/client";
import { ENDPOINTS } from "@/utils/constants";

// Matches CustomerSafeRead in the backend schema; fields with defaults may be absent or null.
export type CustomerProfile = {
  phone_number: string;
  name?: string | null;
  email?: string | null;
  profile_picture_url?: string | null;
  is_email_verified?: boolean | null;
  joined_on?: string | null;
  number_of_trips?: number | null;
  can_reinitiate_email_verification?: boolean | null;
};

export async function fetchCustomerProfile(signal?: AbortSignal): Promise<CustomerProfile> {
  const { data } = await api.get<unknown>(`${ENDPOINTS.CUSTOMER.PROFILE}/`, { signal });
  if (!data || typeof data !== "object" || !("phone_number" in data) || typeof data.phone_number !== "string") {
    throw new Error("Unexpected customer profile response");
  }
  return data as CustomerProfile;
}

export async function logoutCustomer(): Promise<{ message: string }> {
  const { data } = await api.post<{ message: string }>(ENDPOINTS.CUSTOMER.LOGOUT);
  return data;
}
