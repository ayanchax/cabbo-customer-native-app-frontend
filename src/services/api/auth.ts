import { api } from "@/services/api/client";
import { ENDPOINTS } from "@/utils/constants";
import { ONE_SECOND_MS } from "@/utils/dateTimeConstants";
import { SERVER_ERROR_CODES, SERVER_STATUS_CODES } from "@/utils/serverConstants";
import { isAxiosError } from "axios";

export type AuthFlow = "login" | "onboarding";
type OtpTiming = { resendAt: number };
export const DEFAULT_RESEND_SECONDS = 60; // Matches the current web flow when timing is unavailable.

function readTiming(data: unknown): OtpTiming {
  const interval = data && typeof data === "object" && "resend_interval_seconds" in data &&
    typeof data.resend_interval_seconds === "number" && Number.isFinite(data.resend_interval_seconds) &&
    data.resend_interval_seconds >= 0 ? data.resend_interval_seconds : DEFAULT_RESEND_SECONDS;
  // Start at response receipt to avoid client/server clock differences; the server remains authoritative.
  return { resendAt: Date.now() + interval * ONE_SECOND_MS };
}

export function authErrorCode(error: unknown): string | undefined {
  if (!isAxiosError(error) || !error.response?.data || typeof error.response.data !== "object") return undefined;
  const code = (error.response.data as { error_code?: unknown }).error_code;
  return typeof code === "string" ? code : undefined;
}

export function authRetryAfterSeconds(error: unknown): number {
  const data: unknown = isAxiosError(error) ? error.response?.data : undefined;
  // If retry_after_seconds is not present or invalid, we will default to DEFAULT_RESEND_SECONDS to avoid blocking the user indefinitely.
  return data && typeof data === "object" && "retry_after_seconds" in data &&
    typeof data.retry_after_seconds === "number" && Number.isFinite(data.retry_after_seconds) &&
    data.retry_after_seconds > 0 ? data.retry_after_seconds : DEFAULT_RESEND_SECONDS;
}

export async function requestOtp(phone: string): Promise<OtpTiming & { flow: AuthFlow }> {
  // TEMPORARY: force a 429 in development to review the login cooldown UI.
  // if (__DEV__) {
  //   throw Object.assign(new Error("Temporary login rate-limit test"), {
  //     isAxiosError: true,
  //     response: {
  //       status: SERVER_STATUS_CODES.TOO_MANY_REQUESTS,
  //       data: { error_code: SERVER_ERROR_CODES.OTP_RATE_LIMITED, retry_after_seconds: 2345 },
  //     },
  //   });
  // }
  let flow: AuthFlow = "login";
  try {
    const { data } = await api.post<unknown>(ENDPOINTS.AUTH.INITIATE_LOGIN, { phone_number: phone });
    return { flow, ...readTiming(data) };
  } catch (error) {
    if (authErrorCode(error) === SERVER_ERROR_CODES.OTP_ALREADY_SENT) return { flow, ...readTiming(undefined) }; // If the OTP has already been sent, we will return 200 and the default timing to avoid blocking the user indefinitely.
    if (!isAxiosError(error) || error.response?.status !== SERVER_STATUS_CODES.NOT_FOUND) throw error; // Unexpected error, which is not a 404, we will throw it to be handled by the caller.
    flow = "onboarding"; // Perhaps a 404 Not Found error indicates that the user is not registered, so we will try to initiate onboarding instead.
  }
  try {
    const { data } = await api.post<unknown>(ENDPOINTS.AUTH.INITIATE_ONBOARDING, { phone_number: phone });
    return { flow, ...readTiming(data) };
  } catch (error) {
    if (authErrorCode(error) === SERVER_ERROR_CODES.OTP_ALREADY_SENT) return { flow, ...readTiming(undefined) }; // If the OTP has already been sent, we will return 200 and the default timing to avoid blocking the user indefinitely.
    throw error;
  }
}

export async function resendOtp(phone: string): Promise<OtpTiming> {
  const { data } = await api.post<unknown>(ENDPOINTS.AUTH.RESEND_OTP, { phone_number: phone });
  return readTiming(data);
}

export async function requestDeviceSwitch(phone: string): Promise<OtpTiming> {
  try {
    const { data } = await api.post<unknown>(ENDPOINTS.AUTH.SWITCH_DEVICE, { phone_number: phone, consent: true });
    return readTiming(data);
  } catch (error) {
    if (authErrorCode(error) === SERVER_ERROR_CODES.OTP_ALREADY_SENT) return readTiming(undefined);
    throw error;
  }
}

export async function verifyOtp(phone: string, otp: string, flow: AuthFlow, switchSession = false): Promise<void> {
  await api.post(flow === "login" ? ENDPOINTS.AUTH.LOGIN_WITH_OTP : ENDPOINTS.AUTH.VERIFY_ONBOARDING_WITH_OTP, {
    phone_number: phone,
    otp,
    ...(flow === "login" && switchSession ? { switch_session: true } : {}),
  });
}

export async function completeOnboarding(phone: string, name: string, email: string): Promise<void> {
  await api.post(ENDPOINTS.AUTH.ONBOARD_AND_LOGIN, { phone_number: phone, name, email: email || null });
}

export async function checkSession(): Promise<boolean> {
  try {
    const { data } = await api.get<unknown>(ENDPOINTS.CUSTOMER.IS_LOGGED_IN);
    if (typeof data !== "boolean") throw new Error("Unexpected session response");
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === SERVER_STATUS_CODES.UNAUTHORIZED) return false;
    throw error;
  }
}
