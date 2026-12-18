/** Parse non-negative numbers and addition/subtraction without executing code. */
export function parseHealth(input: string): { current: number; max: number } | null {
  const parts = input.split("/");
  if (parts.length !== 2) return null;
  const number = "(?:\\d+(?:\\.\\d+)?|\\.\\d+)";
  const expression = parts[0].replace(/\s/g, "");
  const maximum = parts[1].trim();
  if (!new RegExp(`^${number}(?:[+-]${number})*$`).test(expression) ||
      !new RegExp(`^${number}$`).test(maximum)) return null;
  const terms = expression.match(/[+-]?(?:\d+(?:\.\d+)?|\.\d+)/g);
  if (!terms) return null;
  const current = terms.reduce((sum, term) => sum + Number(term), 0);
  const max = Number(maximum);
  return Number.isFinite(current) && Number.isFinite(max) && current >= 0
    ? { current, max }
    : null;
}
