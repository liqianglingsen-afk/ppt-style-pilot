#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_STYLES = path.resolve(SCRIPT_DIR, "../assets/style-library/styles.json");
const DEFAULT_COMPATIBILITY = path.resolve(
  SCRIPT_DIR,
  "../assets/style-library/compatibility.json",
);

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

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function normalizeBrief(brief, dimensions) {
  if (!brief || typeof brief !== "object") {
    throw new Error("Brief must be a JSON object.");
  }
  const targets = {};
  const weights = {};
  for (const dimension of dimensions) {
    const rawTarget = Number(brief.targets?.[dimension] ?? 5);
    const rawWeight = Number(brief.weights?.[dimension] ?? 1);
    if (!Number.isFinite(rawTarget) || !Number.isFinite(rawWeight)) {
      throw new Error(`Invalid numeric value for dimension: ${dimension}`);
    }
    targets[dimension] = clamp(rawTarget, 1, 10);
    weights[dimension] = clamp(rawWeight, 0.1, 5);
  }
  return {
    ...brief,
    targets,
    weights,
    constraints: {
      regulated: Boolean(brief.constraints?.regulated),
      requiresData: Boolean(brief.constraints?.requiresData),
      requiresPhotography: Boolean(brief.constraints?.requiresPhotography),
      minTrust: brief.constraints?.minTrust == null
        ? null
        : clamp(Number(brief.constraints.minTrust), 1, 10),
      maxExperimentation: brief.constraints?.maxExperimentation == null
        ? null
        : clamp(Number(brief.constraints.maxExperimentation), 1, 10),
      blockedStyles: Array.isArray(brief.constraints?.blockedStyles)
        ? brief.constraints.blockedStyles
        : [],
    },
  };
}

function calculatePenalty(style, constraints) {
  const reasons = [];
  let points = 0;

  if (constraints.regulated && style.scores.experimentation > 6) {
    const value = (style.scores.experimentation - 6) * 7;
    points += value;
    reasons.push(`regulated context: -${value.toFixed(1)}`);
  }
  if (
    constraints.maxExperimentation != null
    && style.scores.experimentation > constraints.maxExperimentation
  ) {
    const value = (style.scores.experimentation - constraints.maxExperimentation) * 4;
    points += value;
    reasons.push(`experimentation limit: -${value.toFixed(1)}`);
  }
  if (constraints.minTrust != null && style.scores.trust < constraints.minTrust) {
    const value = (constraints.minTrust - style.scores.trust) * 6;
    points += value;
    reasons.push(`trust requirement: -${value.toFixed(1)}`);
  }
  if (constraints.requiresData && style.scores.data < 7) {
    const value = (7 - style.scores.data) * 5;
    points += value;
    reasons.push(`data capability: -${value.toFixed(1)}`);
  }
  if (constraints.requiresPhotography && style.scores.photography < 7) {
    const value = (7 - style.scores.photography) * 5;
    points += value;
    reasons.push(`photography capability: -${value.toFixed(1)}`);
  }

  return { points, reasons };
}

function scoreStyle(style, brief, dimensions) {
  let weightedDistance = 0;
  let weightTotal = 0;
  const dimensionFits = [];

  for (const dimension of dimensions) {
    const weight = brief.weights[dimension];
    const distance = Math.abs(style.scores[dimension] - brief.targets[dimension]);
    weightedDistance += weight * distance;
    weightTotal += weight;
    dimensionFits.push({
      dimension,
      target: brief.targets[dimension],
      style: style.scores[dimension],
      weight,
      closeness: 1 - distance / 9,
    });
  }

  const fit = 100 * (1 - weightedDistance / (9 * weightTotal));
  const penalty = calculatePenalty(style, brief.constraints);
  const score = clamp(fit - penalty.points, 0, 100);
  const strengths = dimensionFits
    .sort((left, right) => (right.closeness * right.weight) - (left.closeness * left.weight))
    .slice(0, 4)
    .map((item) => item.dimension);

  return {
    id: style.id,
    nameZh: style.nameZh,
    nameEn: style.nameEn,
    score: Number(score.toFixed(2)),
    rawFit: Number(fit.toFixed(2)),
    penalty: Number(penalty.points.toFixed(2)),
    penaltyReasons: penalty.reasons,
    matchedDimensions: strengths,
    summary: style.summary,
  };
}

function blockedPairSet(compatibility) {
  return new Set(
    compatibility.blockedPairs.flatMap(([left, right]) => [
      `${left}::${right}`,
      `${right}::${left}`,
    ]),
  );
}

function chooseSecondary(primary, ranking, compatibility) {
  const rankingById = new Map(ranking.map((item, index) => [item.id, { ...item, rank: index }]));
  const blocked = blockedPairSet(compatibility);
  const options = compatibility.recommendedPairs
    .filter((pair) => pair.primary === primary.id)
    .filter((pair) => !blocked.has(`${pair.primary}::${pair.secondary}`))
    .map((pair) => {
      const secondary = rankingById.get(pair.secondary);
      if (!secondary) return null;
      const rankBonus = Math.max(0, 8 - secondary.rank);
      return {
        ...pair,
        secondaryScore: secondary.score,
        pairingScore: secondary.score + pair.strength * 3 + rankBonus,
      };
    })
    .filter(Boolean)
    .sort((left, right) => right.pairingScore - left.pairingScore);
  return options[0] ?? null;
}

function confidenceFromRanking(ranking) {
  if (ranking.length < 2) return { level: "high", lead: 100 };
  const lead = Number((ranking[0].score - ranking[1].score).toFixed(2));
  if (lead >= 6) return { level: "high", lead };
  if (lead >= 3) return { level: "medium", lead };
  return { level: "low", lead };
}

export function matchStyles(briefInput, styleLibrary, compatibility) {
  const dimensions = styleLibrary.dimensions;
  const brief = normalizeBrief(briefInput, dimensions);
  const blockedStyles = new Set(brief.constraints.blockedStyles);
  const ranking = styleLibrary.styles
    .filter((style) => !blockedStyles.has(style.id))
    .map((style) => scoreStyle(style, brief, dimensions))
    .sort((left, right) => right.score - left.score);

  const formal = brief.constraints.regulated
    || (brief.constraints.maxExperimentation != null
      && brief.constraints.maxExperimentation <= 4);
  const ratio = formal ? compatibility.formalRatio : compatibility.defaultRatio;
  const candidates = ranking.slice(0, 3).map((primary) => {
    const pairing = chooseSecondary(primary, ranking, compatibility);
    return {
      primary: primary.id,
      primaryName: primary.nameZh,
      secondary: pairing?.secondary ?? null,
      secondaryName: pairing ? ranking.find((item) => item.id === pairing.secondary)?.nameZh : null,
      ratio: pairing ? ratio : { primary: 1, secondary: 0 },
      score: primary.score,
      pairingStrength: pairing?.strength ?? 0,
      auxiliaryFunction: pairing?.function ?? null,
      matchedDimensions: primary.matchedDimensions,
      penalties: primary.penaltyReasons,
    };
  });

  return {
    schemaVersion: "1.0",
    brief: {
      title: brief.title ?? "Untitled presentation",
      objective: brief.objective ?? "",
      audience: brief.audience ?? [],
      industry: brief.industry ?? "",
      delivery: brief.delivery ?? "",
      targets: brief.targets,
      weights: brief.weights,
      constraints: brief.constraints,
    },
    confidence: confidenceFromRanking(ranking),
    candidates,
    ranking,
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.brief || !args.out) {
    throw new Error(
      "Usage: node match-styles.mjs --brief <brief.json> --out <style-ranking.json> "
      + "[--styles <styles.json>] [--compatibility <compatibility.json>]",
    );
  }
  const briefDocument = readJson(path.resolve(args.brief));
  const result = matchStyles(
    briefDocument.brief ?? briefDocument,
    readJson(path.resolve(args.styles ?? DEFAULT_STYLES)),
    readJson(path.resolve(args.compatibility ?? DEFAULT_COMPATIBILITY)),
  );
  const outputPath = path.resolve(args.out);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(result, null, 2)}\n`);
  process.stdout.write(
    `Matched ${result.ranking.length} styles. Top: ${result.candidates[0].primary}. `
    + `Confidence: ${result.confidence.level}.\n`,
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
