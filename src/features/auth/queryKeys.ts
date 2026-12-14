// All auth specific queries belong under this prefix so logout can clear them together.
export const authQueryKeys = {
  all: ["auth"] as const,
  session: ["auth", "session"] as const,
};

