#!/usr/bin/env node
// WCAG 2.x contrast ratios for every text/background pair used on the site.
const T = {
  maroon: "#7f0d15", "maroon-deep": "#560a10", cream: "#f6efe3", stone: "#e7dccb",
  ink: "#1b1411", umber: "#5a473d", candle: "#ebd2a8", white: "#ffffff", black: "#000000",
};
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const ratio = (a, b) => {
  const [x, y] = [lum(T[a]), lum(T[b])].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const pairs = [
  ["ink", "cream", "Body text on cream"], ["ink", "white", "Body text on white"],
  ["umber", "cream", "Secondary text on cream"], ["umber", "white", "Secondary text on white"],
  ["ink", "stone", "Body text on stone"], ["umber", "stone", "Secondary text on stone"],
  ["maroon", "cream", "Maroon headings/links on cream"], ["maroon", "white", "Maroon headings/links on white"],
  ["maroon", "stone", "Maroon text on stone"],
  ["white", "maroon", "White on maroon (primary button)"], ["cream", "maroon", "Cream on maroon"],
  ["white", "maroon-deep", "White on deep maroon (hover)"], ["cream", "maroon-deep", "Cream on deep maroon"],
  ["cream", "ink", "Cream text on ink (evening)"], ["white", "ink", "White text on ink (evening)"],
  ["candle", "ink", "Candle highlight text on ink"], ["candle", "maroon-deep", "Candle on deep maroon"],
  ["maroon", "ink", "Maroon text on ink (FORBIDDEN)"], ["maroon", "black", "Maroon text on black (FORBIDDEN)"],
];
if (process.argv[1] === import.meta.filename) {
  console.log("| Text | Background | Ratio | AA normal (4.5) | AAA (7) | Use |\n|---|---|---|---|---|---|");
  for (const [f, b, use] of pairs) {
    const r = ratio(f, b);
    console.log(`| \`${T[f]}\` ${f} | \`${T[b]}\` ${b} | ${r.toFixed(2)}:1 | ${r >= 4.5 ? "pass" : "FAIL"} | ${r >= 7 ? "pass" : "–"} | ${use} |`);
  }
}
