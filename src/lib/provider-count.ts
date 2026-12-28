/** Provider count with Egyptian Arabic plural rules */
export function providerCountText(count: number): string {
  if (count === 0) return "قريباً";
  if (count === 1) return "مقدم خدمة واحد";
  if (count === 2) return "اتنين مقدمين خدمة";
  return `${count} ${count <= 10 ? "مقدمين خدمة" : "مقدم خدمة"}`;
}
