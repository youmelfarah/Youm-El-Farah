// Checks text/background pairs against the live tokens in src/app/globals.css.
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");

function tokens(selector) {
  const start = css.indexOf(selector);
  if (start < 0) throw new Error(`Missing block: ${selector}`);
  const block = css.slice(start, css.indexOf("\n}", start));
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const SURFACES = ["surface", "surface-raised", "surface-muted", "tint-petal", "tint-blush", "tint-rose"];
const pairs = [];
for (const [theme, selector] of [["light", '[data-theme="light"] {'], ["dark", '\n[data-theme="dark"] {']]) {
  const t = tokens(selector);
  const add = (fg, bg, min = 4.5) => pairs.push([theme, fg, bg, contrast(t[fg], t[bg]), min]);
  for (const bg of SURFACES) for (const fg of ["text", "text-muted"]) add(fg, bg);
  for (const bg of SURFACES.slice(0, 5)) for (const fg of ["primary", "accent-text"]) add(fg, bg);
  for (const bg of ["surface", "surface-raised"]) {
    for (const fg of ["danger", "success", "warning"]) add(fg, bg);
    add("border-strong", bg, 3);
  }
  for (const s of ["danger", "success", "warning"]) add(s, `${s}-muted`);
  add("on-primary", "primary");
  add("on-primary", "primary-hover");
  add("accent-contrast", "accent");
  add("text-inverse", "text");
}
for (let i = 0; i < 5; i++) {
  const t = tokens(`.journey-tone-${i} {`);
  for (const fg of ["journey-text", "journey-muted"]) {
    pairs.push([`journey ${i}`, fg, "journey-bg", contrast(t[fg], t["journey-bg"]), 4.5]);
  }
}

const failed = pairs.filter(([, , , ratio, min]) => ratio < min);
for (const [theme, fg, bg, ratio, min] of failed) {
  console.log(`FAIL ${theme}: ${fg} on ${bg} is ${ratio.toFixed(2)}, needs ${min}`);
}
console.log(`${pairs.length} pairs checked, ${failed.length} failed`);
process.exitCode = failed.length ? 1 : 0;
