import { api } from "@/services/api/client";
import { ENDPOINTS } from "@/utils/constants";
import { SERVER_ERROR_CODES, SERVER_STATUS_CODES } from "@/utils/serverConstants";
import { isAxiosError } from "axios";

export type AuthFlow = "login" | "onboarding";
type OtpTiming = { resendAt: number };
const DEFAULT_RESEND_SECONDS = 60; // Matches the current web flow when timing is unavailable.

function readTiming(data: unknown): OtpTiming {
  if (data && typeof data === "object" && "resend_interval_seconds" in data &&
      typeof data.resend_interval_seconds === "number" && Number.isFinite(data.resend_interval_seconds) &&
      data.resend_interval_seconds >= 0 && "last_sent_at" in data && typeof data.last_sent_at === "string") {
    // The backend sends UTC even when its timestamp has no timezone suffix.
    const timestamp = data.last_sent_at;
    const hasTimezone = /(?:z|[+-]\d{2}:?\d{2})$/i.test(timestamp);
    const sentAt = Date.parse(hasTimezone ? timestamp : `${timestamp}Z`);
    if (Number.isFinite(sentAt)) return { resendAt: sentAt + data.resend_interval_seconds * 1000 };
  }
  return { resendAt: Date.now() + DEFAULT_RESEND_SECONDS * 1000 };
}

export function authErrorCode(error: unknown): string | undefined {
  if (!isAxiosError(error) || !error.response?.data || typeof error.response.data !== "object") return undefined;
  const code = (error.response.data as { error_code?: unknown }).error_code;
  return typeof code === "string" ? code : undefined;
}

export async function requestOtp(phone: string): Promise<OtpTiming & { flow: AuthFlow }> {
  let flow: AuthFlow = "login";
  try {
    const { data } = await api.post<unknown>(ENDPOINTS.AUTH.INITIATE_LOGIN, { phone_number: phone });
    return { flow, ...readTiming(data) };
  } catch (error) {
    if (authErrorCode(error) === SERVER_ERROR_CODES.OTP_ALREADY_SENT) return { flow, ...readTiming(undefined) };
    if (!isAxiosError(error) || error.response?.status !== SERVER_STATUS_CODES.NOT_FOUND) throw error; // Unexpected error, which is not a 404, we will throw it to be handled by the caller.
    flow = "onboarding"; // Perhaps a 404 Not Found error indicates that the user is not registered, so we will try to initiate onboarding instead.
  }
  try {
    const { data } = await api.post<unknown>(ENDPOINTS.AUTH.INITIATE_ONBOARDING, { phone_number: phone });
    return { flow, ...readTiming(data) };
  } catch (error) {
    if (authErrorCode(error) === SERVER_ERROR_CODES.OTP_ALREADY_SENT) return { flow, ...readTiming(undefined) };
    throw error;
  }
}

export async function resendOtp(phone: string): Promise<OtpTiming> {
  const { data } = await api.post<unknown>(ENDPOINTS.AUTH.RESEND_OTP, { phone_number: phone });
  return readTiming(data);
}

export async function verifyOtp(phone: string, otp: string, flow: AuthFlow): Promise<void> {
  await api.post(flow === "login" ? ENDPOINTS.AUTH.LOGIN_WITH_OTP : ENDPOINTS.AUTH.VERIFY_ONBOARDING_WITH_OTP, { phone_number: phone, otp });
}

export async function completeOnboarding(phone: string, name: string, email: string): Promise<void> {
  await api.post(ENDPOINTS.AUTH.ONBOARD_AND_LOGIN, { phone_number: phone, name, email: email || null });
}

export async function checkSession(): Promise<boolean> {
  const { data } = await api.get<unknown>(ENDPOINTS.CUSTOMER.IS_LOGGED_IN);
  if (typeof data !== "boolean") throw new Error("Unexpected session response");
  return data;
}
