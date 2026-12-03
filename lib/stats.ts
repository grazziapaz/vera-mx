export function median(values: number[]): number {
  if (values.length === 0) return Number.NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid];
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function pctLabel(ratio: number, digits = 1): string {
  const value = ratio * 100;
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(digits)}%`;
}

export function mxn(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}
