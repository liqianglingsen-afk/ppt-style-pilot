#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const stylesPath = path.resolve(SCRIPT_DIR, "../assets/style-library/styles.json");
const compatibilityPath = path.resolve(
  SCRIPT_DIR,
  "../assets/style-library/compatibility.json",
);
const library = JSON.parse(fs.readFileSync(stylesPath, "utf8"));
const compatibility = JSON.parse(fs.readFileSync(compatibilityPath, "utf8"));
const errors = [];

if (library.styles.length !== 14) {
  errors.push(`Expected 14 styles, found ${library.styles.length}.`);
}

const ids = new Set();
for (const style of library.styles) {
  if (ids.has(style.id)) errors.push(`Duplicate style id: ${style.id}`);
  ids.add(style.id);
  for (const dimension of library.dimensions) {
    const value = style.scores?.[dimension];
    if (!Number.isFinite(value) || value < 1 || value > 10) {
      errors.push(`${style.id}.${dimension} must be between 1 and 10.`);
    }
  }
  for (const key of [
    "palette",
    "typography",
    "layout",
    "imagery",
    "charts",
    "pageTypes",
    "forbidden",
    "caseLinks",
  ]) {
    if (style[key] == null) errors.push(`${style.id} is missing ${key}.`);
  }
  for (const link of style.caseLinks ?? []) {
    if (!String(link.url).startsWith("https://")) {
      errors.push(`${style.id} has a non-HTTPS case link.`);
    }
  }
}

for (const pair of compatibility.recommendedPairs) {
  if (!ids.has(pair.primary)) errors.push(`Unknown primary pair style: ${pair.primary}`);
  if (!ids.has(pair.secondary)) errors.push(`Unknown secondary pair style: ${pair.secondary}`);
}
for (const pair of compatibility.blockedPairs) {
  for (const id of pair) {
    if (!ids.has(id)) errors.push(`Unknown blocked pair style: ${id}`);
  }
}

if (errors.length) {
  process.stderr.write(`${errors.join("\n")}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(
    `Style library valid: ${library.styles.length} styles, `
    + `${compatibility.recommendedPairs.length} recommended pairs, `
    + `${compatibility.blockedPairs.length} blocked pairs.\n`,
  );
}
