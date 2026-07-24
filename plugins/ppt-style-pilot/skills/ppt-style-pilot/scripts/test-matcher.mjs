#!/usr/bin/env node

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { matchStyles } from "./match-styles.mjs";
import { buildStyleSpec } from "./build-style-spec.mjs";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPT_DIR, "..");
const library = JSON.parse(
  fs.readFileSync(path.join(ROOT, "assets/style-library/styles.json"), "utf8"),
);
const compatibility = JSON.parse(
  fs.readFileSync(path.join(ROOT, "assets/style-library/compatibility.json"), "utf8"),
);
const fixturesDirectory = path.join(ROOT, "tests/fixtures");
const fixtureFiles = fs.readdirSync(fixturesDirectory)
  .filter((name) => name.endsWith(".json"))
  .sort();

for (const fixtureFile of fixtureFiles) {
  const fixture = JSON.parse(
    fs.readFileSync(path.join(fixturesDirectory, fixtureFile), "utf8"),
  );
  const result = matchStyles(fixture.brief, library, compatibility);
  assert.equal(
    result.candidates[0].primary,
    fixture.expectedPrimary,
    `${fixtureFile}: expected ${fixture.expectedPrimary}, got ${result.candidates[0].primary}`,
  );
  assert.equal(result.candidates.length, 3);
  assert.ok(result.candidates[0].score >= result.candidates[1].score);
  const spec = buildStyleSpec(result, library);
  assert.equal(spec.selection.primary, fixture.expectedPrimary);
  assert.ok(spec.palette && spec.typography && spec.layout && spec.imagery && spec.charts);
  process.stdout.write(
    `PASS ${fixtureFile}: ${result.candidates[0].primary}`
    + `${result.candidates[0].secondary ? ` + ${result.candidates[0].secondary}` : ""}\n`,
  );
}

process.stdout.write(`Matcher tests passed: ${fixtureFiles.length} fixtures.\n`);
