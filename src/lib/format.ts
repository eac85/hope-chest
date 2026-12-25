const FRACTIONS: Array<[number, string]> = [
  [0.125, "⅛"],
  [0.25, "¼"],
  [0.375, "⅜"],
  [0.5, "½"],
  [0.625, "⅝"],
  [0.75, "¾"],
  [0.875, "⅞"],
];

export function formatYards(value: number): string {
  const whole = Math.floor(value + 1e-9);
  const frac = Math.round((value - whole) * 8) / 8;
  const mark = FRACTIONS.find(([n]) => Math.abs(n - frac) < 0.001)?.[1] ?? "";
  if (whole === 0 && mark) return mark;
  if (!mark) return String(whole || value);
  return `${whole}${mark}`;
}

export function longestPiece(pieces: number[]): number {
  return pieces.reduce((max, piece) => Math.max(max, piece), 0);
}

export function totalYards(pieces: number[]): number {
  return pieces.reduce((sum, piece) => sum + piece, 0);
}

export function newId(): string {
  return crypto.randomUUID();
}
