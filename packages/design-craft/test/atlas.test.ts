import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildAtlas } from "../src/atlas.js";
import { parseJsonl } from "../src/dataset.js";
import { vocabularySchema } from "../src/vocabulary.js";

const dir = path.join(__dirname, "..", "corpus", "dtc-v1");
const atlas = () =>
  buildAtlas({
    vocabulary: vocabularySchema.parse(JSON.parse(readFileSync(path.join(dir, "vocabulary.json"), "utf8"))),
    labels: parseJsonl(readFileSync(path.join(dir, "labels.jsonl"), "utf8")),
    taxonomy: JSON.parse(readFileSync(path.join(dir, "taxonomy.json"), "utf8")),
    benchmarks: JSON.parse(readFileSync(path.join(dir, "benchmarks.json"), "utf8")),
  });

describe("atlas", () => {
  const { files, findings } = atlas();

  it("gives every labelled brand a page and lists it", () => {
    const labels = parseJsonl(readFileSync(path.join(dir, "labels.jsonl"), "utf8"));
    const brands = new Set(labels.map((r) => r.brand));
    for (const b of brands) expect(files.has(`brands/${b}.md`), b).toBe(true);
    expect(files.get("brands/README.md")!.split("\n").filter((l) => l.startsWith("| [")).length).toBe(brands.size);
  });

  it("only links to pages and anchors it generated", () => {
    const broken: string[] = [];
    for (const [file, body] of files) {
      for (const m of body.matchAll(/\]\((?!https?:)([^)#\s]*)(?:#([^)\s]+))?\)/g)) {
        const [, rel, anchor] = m;
        const target = rel ? path.posix.normalize(path.posix.join(path.posix.dirname(file), rel)) : file;
        if (target.endsWith("/") || !target.endsWith(".md")) continue; // directory links render as listings on GitHub
        if (!files.has(target)) broken.push(`${file} → ${target}`);
        else if (anchor && !files.get(target)!.includes(`<a id="${anchor}"></a>`)) broken.push(`${file} → ${target}#${anchor}`);
      }
    }
    expect(broken).toEqual([]);
  });

  it("never states a finding on an identity axis as settled", () => {
    expect(findings.filter((f) => f.kind === "settled" && /ground-tone|type-voice|photography|motion|brand-story/.test(f.axis))).toEqual([]);
  });

  it("publishes no pixels or page copy", () => {
    for (const body of files.values()) expect(body).not.toMatch(/\.(png|jpe?g|webp)\b|data:image/);
  });
});
