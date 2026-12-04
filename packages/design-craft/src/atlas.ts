/**
 * The atlas: the open dataset rendered as linked Markdown, structured by the ontology
 * itself (purchase-path stage → axis → decision → treatment → the storefronts that use it).
 *
 * It is a derived artifact. Every page is rebuilt from the vocabulary, the labels, the
 * taxonomy and the benchmarks, so it can't drift from what the MCP server serves. It
 * carries no pixels and quotes no storefront copy: brands are named and linked, and
 * every description of a page is a model-made label.
 */
import type { Benchmarks, AxisBenchmark, ConversionStage } from "./conversion.js";
import { CONVERSION_STAGES, conversionRole, resolvedObservations, unresolvedProposals } from "./conversion.js";
import type { LabelRecord } from "./labels.js";
import type { Taxonomy } from "./taxonomy.js";
import { admittedValues, type Vocabulary } from "./vocabulary.js";

export interface AtlasInput {
  vocabulary: Vocabulary;
  labels: LabelRecord[];
  taxonomy: Taxonomy;
  benchmarks: Benchmarks;
  /** Display name of the product the atlas belongs to. */
  product?: string;
  /** Where the dataset lives, for links back to the raw files. */
  datasetPath?: string;
  /** brand → why it is in the corpus (from the corpus manifest). */
  rationale?: Record<string, string>;
}

export type AtlasFiles = Map<string, string>;

const STAGE_LABEL: Record<ConversionStage, string> = {
  attention: "Attention",
  orientation: "Orientation",
  evaluation: "Evaluation",
  confidence: "Confidence",
  commitment: "Commitment",
  basket: "Basket",
};
const VIEWPORTS = ["desktop", "mobile"] as const;
const PAGE_ORDER = ["home", "collection", "product", "landing", "cart", "other"];

/** A stroke is a convention once this share of a category's answering brands make it. */
export const SETTLED_SHARE = 0.85;
/** Minimum answering brands before a share is quoted as a finding. */
export const MIN_FINDING_BRANDS = 8;

const pct = (x: number) => `${Math.round(x * 100)}%`;
const esc = (s: string) => s.replace(/\|/g, "\\|").replace(/\n+/g, " ");
const brandSlug = (b: string) => b.replace(/[^a-z0-9.-]/gi, "-");
const CATEGORY_LABEL: Record<string, string> = { "food-bev": "Food & beverage" };
const title = (k: string) =>
  CATEGORY_LABEL[k] ??
  k
    .replace(/-/g, " ")
    .replace(/\b(pdp|cta|ui)\b/gi, (m) => m.toUpperCase())
    .replace(/^./, (c) => c.toUpperCase());
/** Family anchors are prefixed: a family and one of its values can share a key. */
const decisionAnchor = (key: string) => `decision-${key}`;
/** Below this many answering brands a category cell is not worth quoting. */
const MIN_CELL_BRANDS = 3;

export interface AtlasFinding {
  kind: "settled" | "category-split";
  axis: string;
  stage: ConversionStage;
  scope: string;
  text: string;
  /** For category splits: the dominant decision per category, with counts. */
  categories?: { category: string; family: string; brands: number; of: number }[];
  family?: string;
  brands?: number;
  of?: number;
}

export function buildAtlas(input: AtlasInput): { files: AtlasFiles; findings: AtlasFinding[] } {
  const { vocabulary: v, labels, taxonomy: t, benchmarks: b } = input;
  const product = input.product ?? "Conversion Design MCP";
  const files: AtlasFiles = new Map();
  const season = b.source.season;

  // ── Index the labels ──
  const brands = new Map<string, { category: string; origin: string; records: LabelRecord[] }>();
  for (const r of labels) {
    const e = brands.get(r.brand) ?? brands.set(r.brand, { category: r.category, origin: new URL(r.url).origin, records: [] }).get(r.brand)!;
    e.records.push(r);
  }
  // axis|value → brand → set of "pageType · viewport"
  const users = new Map<string, Map<string, Set<string>>>();
  for (const r of labels) {
    for (const o of resolvedObservations(v, r)) {
      const k = `${o.axis}|${o.value}`;
      const m = users.get(k) ?? users.set(k, new Map()).get(k)!;
      (m.get(r.brand) ?? m.set(r.brand, new Set()).get(r.brand)!).add(`${r.pageType} · ${r.viewport}`);
    }
  }
  const axes = Object.keys(v.axes)
    .filter((a) => conversionRole(a) && admittedValues(v, a).length)
    .sort();
  const byStage = new Map<ConversionStage, string[]>();
  for (const a of axes) {
    const s = conversionRole(a)!.stage;
    (byStage.get(s) ?? byStage.set(s, []).get(s)!).push(a);
  }
  const categories = Object.entries(b.categories)
    .filter(([k]) => k !== "all")
    .sort(([x], [y]) => x.localeCompare(y));
  const ownCategories = categories.filter(([, c]) => !c.fallback);
  const familyLabel = (axis: string, key: string) => t.axes[axis]?.families.find((f) => f.key === key)?.label ?? title(key);
  const familyOfValue = (axis: string, value: string) => t.axes[axis]?.families.find((f) => f.values.includes(value));
  const isIdentity = (axis: string) => conversionRole(axis)?.lever === "identity";
  const isSeasonal = (axis: string) => !!season && conversionRole(axis)?.lever === "motivation";
  const flag = (axis: string) => (isIdentity(axis) ? " *(identity: reported, never suggested)*" : isSeasonal(axis) ? ` *(seasonal: ${season}, reported, never suggested)*` : "");

  // ── Findings: what the data says, computed, never written by hand ──
  const findings: AtlasFinding[] = [];
  const scopes: { key: string; label: string; get: (cat: string) => Record<string, AxisBenchmark> | undefined }[] = [
    ...VIEWPORTS.map((vp) => ({ key: vp, label: `${vp}`, get: (cat: string) => b.categories[cat]?.viewports?.[vp] })),
    ...["home", "collection", "product"].flatMap((pt) =>
      VIEWPORTS.map((vp) => ({ key: `${pt}:${vp}`, label: `${vp} ${pt} pages`, get: (cat: string) => b.categories[cat]?.pages?.[`${pt}:${vp}`] })),
    ),
  ];
  for (const a of axes) {
    if (isIdentity(a) || isSeasonal(a)) continue;
    let best: AtlasFinding | null = null;
    for (const sc of scopes) {
      const ab = sc.get("all")?.[a];
      const top = ab?.families?.[0];
      if (!ab || !top || top.family === "other" || ab.brands < MIN_FINDING_BRANDS || top.share < SETTLED_SHARE) continue;
      const f: AtlasFinding = {
        kind: "settled",
        axis: a,
        stage: conversionRole(a)!.stage,
        scope: sc.key,
        family: top.family,
        brands: top.brands,
        of: ab.brands,
        text: `${top.label}: ${top.brands} of ${ab.brands} brands on ${sc.label}`,
      };
      if (!best || top.share * Math.log(ab.brands) > (best.brands! / best.of!) * Math.log(best.of!)) best = f;
    }
    if (best) findings.push(best);
  }
  for (const a of axes) {
    if (isSeasonal(a)) continue;
    for (const sc of scopes.slice(0, 2)) {
      const tops = ownCategories
        .map(([cat]) => {
          const ab = sc.get(cat)?.[a];
          const top = ab?.families?.[0];
          return ab && top && top.family !== "other" && ab.brands >= 5 ? { category: cat, family: top.family, brands: top.brands, of: ab.brands } : null;
        })
        .filter((x): x is NonNullable<typeof x> => !!x);
      const fams = new Set(tops.map((x) => x.family));
      if (tops.length >= 3 && fams.size >= 2) {
        const strong = tops.filter((x) => x.brands / x.of >= 0.6);
        if (new Set(strong.map((x) => x.family)).size < 2) continue;
        findings.push({
          kind: "category-split",
          axis: a,
          stage: conversionRole(a)!.stage,
          scope: sc.key,
          categories: tops,
          text: strong.map((x) => `${title(x.category)}: ${familyLabel(a, x.family)} (${x.brands} of ${x.of})`).join(" · "),
        });
      }
    }
  }

  // ── README: the front door ──
  const total = brands.size;
  const admitted = axes.reduce((n, a) => n + admittedValues(v, a).length, 0);
  const famCount = axes.reduce((n, a) => n + (t.axes[a]?.families.length ?? 0), 0);
  const mermaid = [
    "```mermaid",
    "flowchart LR",
    ...CONVERSION_STAGES.map((s, i) => `  S${i}["<b>${STAGE_LABEL[s.stage]}</b><br/>${(byStage.get(s.stage) ?? []).length} axes"]`),
    `  ${CONVERSION_STAGES.map((_, i) => `S${i}`).join(" --> ")}`,
    ...CONVERSION_STAGES.map((s, i) => `  click S${i} "./stages/${s.stage}.md"`),
    "```",
  ].join("\n");
  files.set(
    "README.md",
    [
      `# The ${product} atlas`,
      "",
      `A map of how ${total} DTC storefronts design the path to purchase, organized by the ontology the ${product} reasons with. Every page here is generated from the open dataset${input.datasetPath ? ` in [\`${input.datasetPath}\`](${input.datasetPath})` : ""}, so it says exactly what the server knows.`,
      "",
      "| | |",
      "|---|--:|",
      `| Storefronts | ${total} |`,
      `| Categories | ${categories.length} |`,
      `| Labelled pages (page × viewport) | ${labels.length} |`,
      `| Axes (design questions) | ${axes.length} |`,
      `| Decisions (families of treatments) | ${famCount} |`,
      `| Treatments (named answers, each used by ≥${v.admissionThreshold} brands) | ${admitted} |`,
      `| Captured | ${b.source.capturedFrom} to ${b.source.capturedTo} |`,
      "",
      "## How it's organized",
      "",
      "Every axis answers one question a shopper's purchase depends on, and sits at one stage of the purchase path:",
      "",
      mermaid,
      "",
      "- **Stage** → [`stages/`](stages/): where in the path the work happens, and the question it answers.",
      "- **Axis** → [`axes/`](axes/): one design question (how product detail is disclosed, where trust signals sit).",
      "- **Decision** → a family of treatments that answer the axis the same way.",
      "- **Treatment** → a named, specific answer, admitted only once 3 different brands use it.",
      "- **Storefront** → [`brands/`](brands/README.md): every labelled page, and which treatment it uses on each axis.",
      "- **Category** → [`categories/`](categories/): what is conventional in apparel, beauty, home and the rest, by device.",
      "",
      "## What the data says",
      "",
      "### Settled: conventions almost every brand shares",
      "",
      ...findings
        .filter((f) => f.kind === "settled")
        .sort((x, y) => y.brands! / y.of! - x.brands! / x.of!)
        .slice(0, 12)
        .map((f) => `- **[${title(f.axis)}](axes/${f.axis}.md)**: ${f.text}.`),
      "",
      "### Category-specific: where an average would mislead",
      "",
      ...findings
        .filter((f) => f.kind === "category-split")
        .slice(0, 10)
        .map((f) => `- **[${title(f.axis)}](axes/${f.axis}.md)** (${f.scope}): ${f.text}.`),
      "",
      "## How to read the numbers",
      "",
      "- Counts are **brands**, not pages. \"40 of 41\" means 41 brands had a page where the question applied, and 40 answered it this way.",
      "- A count says what shoppers in a category are **used to**. It is not a measurement of what converts. Treat every move as a hypothesis to test.",
      "- **Identity** axes (type, colour ground, photography, motion, brand story) are reported, never suggested. That's where a brand should differ.",
      ...(season ? [`- **Season: ${season}.** Promotional axes (hero message, offers, overlays) describe the season, so they are reported and never suggested.`] : []),
      "- Every label is **model-made** (`confirmed: false`) until a person confirms it. If one looks wrong, open an issue on the treatment's axis page.",
      "- No screenshots or page copy are published. Storefront imagery belongs to its owners: follow the links to see the pages.",
      "",
      `## Use it from an agent`,
      "",
      `The ${product} serves this atlas to any MCP client: benchmarks for your category, an audit of a screenshot that names the next moves, and what's distinctive about your brand. Connect the hosted server at \`https://design.mcp.avant-garde.ai/api/mcp\` (sign in with Google), or run it yourself with \`npx -y @avant-garde/conversion-design-mcp\`.`,
      "",
    ].join("\n"),
  );

  // ── Stages ──
  for (const s of CONVERSION_STAGES) {
    const list = byStage.get(s.stage) ?? [];
    files.set(
      `stages/${s.stage}.md`,
      [
        `# ${STAGE_LABEL[s.stage]}`,
        "",
        `> ${s.question}`,
        "",
        `[← Atlas](../README.md)`,
        "",
        "| Axis | Lever | The question | Brands answering | Most common decision |",
        "|---|---|---|--:|---|",
        ...list.map((a) => {
          const r = conversionRole(a)!;
          const ab = b.categories.all?.axes[a];
          const top = ab?.families?.[0];
          return `| [${title(a)}](../axes/${a}.md) | ${r.lever} | ${esc(r.job)} | ${ab?.brands ?? 0} | ${top ? `${top.label} (${top.brands})` : "—"}${flag(a)} |`;
        }),
        "",
      ].join("\n"),
    );
  }

  // ── Axes ──
  for (const a of axes) {
    const r = conversionRole(a)!;
    const ax = v.axes[a]!;
    const all = b.categories.all?.axes[a];
    const fams = t.axes[a]?.families ?? [];
    const lines = [
      `# ${title(a)}`,
      "",
      `> ${r.job}`,
      "",
      `[← Atlas](../README.md) · Stage: [${STAGE_LABEL[r.stage]}](../stages/${r.stage}.md) · Lever: ${r.lever}${flag(a)}`,
      "",
      ax.description ? `${ax.description}\n` : "",
      `**${all?.brands ?? 0} of ${total} brands** answered this question on at least one page.`,
      "",
    ];
    if (all?.families?.length) {
      lines.push("## Decisions", "", "```mermaid", `pie showData title ${title(a)}: brands per decision`);
      for (const f of all.families.slice(0, 8)) lines.push(`  "${f.label.replace(/"/g, "'")}" : ${f.brands}`);
      lines.push("```", "");
      lines.push("| Decision | Brands | Share | By device |", "|---|--:|--:|---|");
      for (const f of all.families) {
        const dev = VIEWPORTS.map((vp) => {
          const vb = b.categories.all?.viewports?.[vp]?.[a];
          const vf = vb?.families?.find((x) => x.family === f.family);
          return vb && vf ? `${vp} ${vf.brands}/${vb.brands}` : null;
        })
          .filter(Boolean)
          .join(" · ");
        lines.push(`| [${f.label}](#${decisionAnchor(f.family)}) | ${f.brands} | ${pct(f.share)} | ${dev} |`);
      }
      lines.push("");
    }
    if (ownCategories.length) {
      lines.push("## By category", "", `Most common decision in each category with at least ${b.minBrands} brands, by device.`, "");
      lines.push("| Category | Desktop | Mobile |", "|---|---|---|");
      for (const [cat] of ownCategories) {
        const cell = (vp: (typeof VIEWPORTS)[number]) => {
          const ab = b.categories[cat]?.viewports?.[vp]?.[a];
          const top = ab?.families?.[0];
          return ab && top && ab.brands >= MIN_CELL_BRANDS ? `${top.label} (${top.brands} of ${ab.brands})` : "—";
        };
        lines.push(`| [${title(cat)}](../categories/${cat}.md) | ${cell("desktop")} | ${cell("mobile")} |`);
      }
      lines.push("");
    }
    lines.push("## Treatments", "");
    const groups = fams.length ? fams : [{ key: "all", label: "All treatments", description: "", values: admittedValues(v, a) }];
    for (const f of groups) {
      const vals = f.values.filter((x) => admittedValues(v, a).includes(x));
      if (!vals.length) continue;
      lines.push(`### ${f.label}`, "", `<a id="${decisionAnchor(f.key)}"></a>`, "");
      if (f.description) lines.push(f.description, "");
      for (const val of vals.sort((x, y) => (users.get(`${a}|${y}`)?.size ?? 0) - (users.get(`${a}|${x}`)?.size ?? 0))) {
        const entry = ax.values[val]!;
        const who = users.get(`${a}|${val}`);
        lines.push(`#### \`${val}\``, "", `<a id="${val}"></a>`, "");
        if (entry.gloss) lines.push(`${entry.gloss}`, "");
        if (who?.size) {
          lines.push(
            `Seen at ${who.size} brand${who.size === 1 ? "" : "s"}: ` +
              [...who]
                .sort(([x], [y]) => x.localeCompare(y))
                .map(([br, where]) => `[${br}](../brands/${brandSlug(br)}.md) (${[...where].sort().join(", ")})`)
                .join(" · "),
            "",
          );
        }
        if (entry.aliases?.length) lines.push(`<sub>Also labelled: ${entry.aliases.map((x) => `\`${x}\``).join(", ")}</sub>`, "");
      }
    }
    files.set(`axes/${a}.md`, lines.filter((l, i, arr) => !(l === "" && arr[i - 1] === "")).join("\n") + "\n");
  }

  // ── Categories ──
  for (const [cat, cb] of categories) {
    const own = brands.size ? [...brands].filter(([, e]) => e.category === cat).map(([k]) => k).sort() : [];
    const lines = [
      `# ${title(cat)}`,
      "",
      `[← Atlas](../README.md) · ${cb.brands} storefronts`,
      "",
    ];
    if (cb.fallback) {
      lines.push(`Fewer than ${b.minBrands} brands, so this category has no conventions of its own yet. The server compares its pages with [all categories](../README.md).`, "");
    } else {
      lines.push("## Conventions", "", "The most common decision per axis, by device. Counts are brands in this category.", "");
      for (const s of CONVERSION_STAGES) {
        const list = (byStage.get(s.stage) ?? []).filter((a) => cb.axes[a]);
        if (!list.length) continue;
        lines.push(`### ${STAGE_LABEL[s.stage]}`, "", "| Axis | Desktop | Mobile |", "|---|---|---|");
        for (const a of list) {
          const cell = (vp: (typeof VIEWPORTS)[number]) => {
            const ab = cb.viewports?.[vp]?.[a];
            const top = ab?.families?.[0];
            return ab && top && ab.brands >= MIN_CELL_BRANDS ? `${top.label} (${top.brands} of ${ab.brands})` : "—";
          };
          lines.push(`| [${title(a)}](../axes/${a}.md)${isIdentity(a) ? " ◇" : isSeasonal(a) ? " ☼" : ""} | ${cell("desktop")} | ${cell("mobile")} |`);
        }
        lines.push("");
      }
      lines.push(`◇ identity axis: reported, never suggested.${season ? ` ☼ seasonal (${season}): reported, never suggested.` : ""}`, "");
    }
    lines.push("## Storefronts", "", own.map((br) => `[${br}](../brands/${brandSlug(br)}.md)`).join(" · "), "");
    files.set(`categories/${cat}.md`, lines.join("\n"));
  }

  // ── Brands ──
  const brandRows: string[] = [];
  for (const [br, e] of [...brands].sort(([x], [y]) => x.localeCompare(y))) {
    const recs = [...e.records].sort((x, y) => PAGE_ORDER.indexOf(x.pageType) - PAGE_ORDER.indexOf(y.pageType) || x.viewport.localeCompare(y.viewport));
    const lines = [
      `# ${br}`,
      "",
      `[← All storefronts](README.md) · Category: [${title(e.category)}](../categories/${e.category}.md) · [Visit the storefront](${e.origin})`,
      "",
      input.rationale?.[br] ? `<sub>In the corpus because: ${esc(input.rationale[br]!)}</sub>\n` : "",
      "Model-made labels of each captured page. Captured pages change: check the date.",
      "",
    ];
    for (const r of recs) {
      const obs = resolvedObservations(v, r)
        .filter((o) => conversionRole(o.axis))
        .sort((x, y) => CONVERSION_STAGES.findIndex((s) => s.stage === conversionRole(x.axis)!.stage) - CONVERSION_STAGES.findIndex((s) => s.stage === conversionRole(y.axis)!.stage) || x.axis.localeCompare(y.axis));
      lines.push(`## ${title(r.pageType)} · ${r.viewport}`, "", `[${new URL(r.url).pathname}](${r.url}) · captured ${r.capturedAt.slice(0, 10)}`, "");
      if (obs.length) {
        lines.push("| Stage | Axis | Treatment | Decision |", "|---|---|---|---|");
        for (const o of obs) {
          const fam = familyOfValue(o.axis, o.value);
          lines.push(`| ${STAGE_LABEL[conversionRole(o.axis)!.stage]} | [${title(o.axis)}](../axes/${o.axis}.md) | [\`${o.value}\`](../axes/${o.axis}.md#${o.value}) | ${fam ? fam.label : "—"} |`);
        }
        lines.push("");
      }
      const novel = unresolvedProposals(v, r).filter((p) => conversionRole(p.axis));
      if (novel.length) {
        lines.push("<details><summary>Distinctive: treatments not yet seen at 3 brands</summary>", "");
        for (const p of novel) lines.push(`- **${title(p.axis)}**: \`${p.value}\`${p.gloss ? `. ${esc(p.gloss)}` : ""}`);
        lines.push("", "</details>", "");
      }
    }
    files.set(`brands/${brandSlug(br)}.md`, lines.filter((l, i, arr) => !(l === "" && arr[i - 1] === "")).join("\n"));
    const pagesSeen = [...new Set(e.records.map((r) => r.pageType))].sort((x, y) => PAGE_ORDER.indexOf(x) - PAGE_ORDER.indexOf(y));
    const wave = [...new Set(e.records.map((r) => r.capturedAt.slice(0, 7)))].sort().join(", ");
    brandRows.push(`| [${br}](${brandSlug(br)}.md) | [${title(e.category)}](../categories/${e.category}.md) | ${pagesSeen.join(", ")} | ${wave} | [visit](${e.origin}) |`);
  }
  files.set(
    "brands/README.md",
    [
      "# Storefronts",
      "",
      `[← Atlas](../README.md) · ${brands.size} storefronts, labelled page by page.`,
      "",
      "| Storefront | Category | Pages | Captured | |",
      "|---|---|---|---|---|",
      ...brandRows,
      "",
    ].join("\n"),
  );

  return { files, findings };
}
