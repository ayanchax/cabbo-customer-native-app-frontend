export function formatCountdown(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = String(seconds % 60).padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

export function pickRandom<T>(items: readonly [T, ...T[]]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function getTimeGreeting(date = new Date()): { text: string; emoji: string } {
  const hour = date.getHours();
  if (Number.isNaN(hour)) return { text: "Hey", emoji: "👋" };
  if (hour < 12) return { text: "Good morning", emoji: "☀️" };
  if (hour < 17) return { text: "Good afternoon", emoji: "👋" };
  return { text: "Good evening", emoji: "🌙" };
}
