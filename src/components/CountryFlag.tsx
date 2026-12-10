import { Text } from "@/components/Typography";

export function CountryFlag({ countryCode }: { countryCode: string }) {
  const code = countryCode.toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return null;

  const flag = Array.from(code, (letter) =>
    String.fromCodePoint(127397 + letter.charCodeAt(0)),
  ).join("");

  return <Text accessible={false} className="text-xl">{flag}</Text>;
}
