export function parseRupeesToPaise(input: string) {
  const amount = input.trim();
  if (!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(amount)) return null;

  const [rupees, paise = ""] = amount.split(".");
  const value = Number(rupees + paise.padEnd(2, "0"));
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}
