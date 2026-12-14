// All customer-specific queries belong under this prefix so logout can clear them together.
export const customerQueryKeys = {
  all: ["customer"] as const,
  profile: ["customer", "profile"] as const,
};
