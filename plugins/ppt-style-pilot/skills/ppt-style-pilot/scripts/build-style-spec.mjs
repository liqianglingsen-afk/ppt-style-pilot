#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_STYLES = path.resolve(SCRIPT_DIR, "../assets/style-library/styles.json");

function parseArgs(argv) {
  const result = {};
  for (let index = 0; index < argv.length; index += 1) {
    const item = argv[index];
    if (!item.startsWith("--")) continue;
    const key = item.slice(2);
    const value = argv[index + 1];
    if (!value || value.startsWith("--")) {
      result[key] = true;
    } else {
      result[key] = value;
      index += 1;
    }
  }
  return result;
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function uniqueBy(items, keyFunction) {
  const seen = new Set();
  return items.filter((item) => {
    const key = keyFunction(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function buildStyleSpec(ranking, styleLibrary, candidateIndex = 0) {
  const candidate = ranking.candidates?.[candidateIndex];
  if (!candidate) {
    throw new Error(`Candidate index ${candidateIndex} does not exist.`);
  }
  const byId = new Map(styleLibrary.styles.map((style) => [style.id, style]));
  const primary = byId.get(candidate.primary);
  const secondary = candidate.secondary ? byId.get(candidate.secondary) : null;
  if (!primary) throw new Error(`Unknown primary style: ${candidate.primary}`);
  if (candidate.secondary && !secondary) {
    throw new Error(`Unknown secondary style: ${candidate.secondary}`);
  }

  return {
    schemaVersion: "1.0",
    selection: {
      primary: primary.id,
      primaryName: primary.nameZh,
      secondary: secondary?.id ?? null,
      secondaryName: secondary?.nameZh ?? null,
      ratio: candidate.ratio,
      confidence: ranking.confidence,
      score: candidate.score,
      matchedDimensions: candidate.matchedDimensions,
      auxiliaryFunction: candidate.auxiliaryFunction,
    },
    designIntent: {
      summary: primary.summary,
      bestFor: primary.bestFor,
      avoidFor: primary.avoidFor,
      rule: secondary
        ? `Keep ${primary.nameEn} visually dominant; use ${secondary.nameEn} only to ${candidate.auxiliaryFunction}`
        : `Use ${primary.nameEn} consistently throughout the deck.`,
    },
    palette: primary.palette,
    typography: primary.typography,
    layout: primary.layout,
    imagery: primary.imagery,
    charts: secondary
      ? {
          primaryRule: primary.charts.rule,
          auxiliaryRule: secondary.charts.rule,
          density: primary.charts.density,
        }
      : primary.charts,
    pageTypes: uniqueBy(
      [
        ...primary.pageTypes.map((value) => ({ value, source: "primary" })),
        ...(secondary?.pageTypes ?? []).slice(0, 3).map((value) => ({
          value,
          source: "auxiliary",
        })),
      ],
      (item) => item.value,
    ),
    forbidden: uniqueBy(
      [...primary.forbidden, ...(secondary?.forbidden ?? [])],
      (value) => value,
    ),
    caseLinks: uniqueBy(
      [...primary.caseLinks, ...(secondary?.caseLinks ?? [])],
      (item) => item.url,
    ),
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.ranking || !args.out) {
    throw new Error(
      "Usage: node build-style-spec.mjs --ranking <style-ranking.json> "
      + "--out <style-spec.json> [--candidate 0] [--styles <styles.json>]",
    );
  }
  const ranking = readJson(path.resolve(args.ranking));
  const styleLibrary = readJson(path.resolve(args.styles ?? DEFAULT_STYLES));
  const candidateIndex = Number(args.candidate ?? 0);
  const spec = buildStyleSpec(ranking, styleLibrary, candidateIndex);
  const outputPath = path.resolve(args.out);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(spec, null, 2)}\n`);
  process.stdout.write(
    `Built style spec: ${spec.selection.primary}`
    + `${spec.selection.secondary ? ` + ${spec.selection.secondary}` : ""}.\n`,
  );
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try {
    main();
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}
