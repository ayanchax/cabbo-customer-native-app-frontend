import { Text } from "@/components/Typography";

const REGIONAL_INDICATOR_OFFSET = 127397;

export function CountryFlag({ countryCode }: { countryCode: string }) {
  const code = countryCode.toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return null;

  const flag = Array.from(code, (letter) =>
    String.fromCodePoint(REGIONAL_INDICATOR_OFFSET + letter.charCodeAt(0)),
  ).join("");

  return <Text accessible={false} className="text-xl">{flag}</Text>;
}
