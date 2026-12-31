/**
 * What two ways of writing one mobile number have in common, or "" when it is too short to be one:
 * 077 123 4567, +94 77 123 4567, 0094771234567, and 771234567 as the sheet keeps it.
 */
export function mobileKey(value: string | number | undefined): string {
  const digits = String(value ?? "").replace(/\D/g, "");
  return digits.length < 9 ? "" : digits.slice(-9);
}
