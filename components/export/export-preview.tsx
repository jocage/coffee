import Image from "next/image";
import {
  exportFonts,
  formats,
  themes,
  type ExportBlockId,
  type ExportFontId,
  type ExportFormat,
  type ExportThemeId
} from "@/components/export/export-options";
import type { Recipe } from "@/lib/domain";
import { formatDuration } from "@/lib/format";

const defaultBlockOrder: ExportBlockId[] = ["hero", "specs", "steps", "notes", "footer"];
export function ExportPreview({
  recipe,
  format = formats[0],
  themeId = themes[0].id,
  overlayStrength = 65,
  textScale = 100,
  imageZoom = 100,
  cardOpacity = 78,
  cardRadius = 8,
  fontId = exportFonts[0].id,
  enabledBlockIds = ["hero", "specs", "footer"],
  blockOrder = defaultBlockOrder,
  compact = false
}: {
  recipe: Recipe;
  format?: ExportFormat;
  themeId?: ExportThemeId;
  overlayStrength?: number;
  textScale?: number;
  imageZoom?: number;
  cardOpacity?: number;
  cardRadius?: number;
  fontId?: ExportFontId;
  enabledBlockIds?: ExportBlockId[];
  blockOrder?: ExportBlockId[];
  compact?: boolean;
}) {
  const theme = themes.find((item) => item.id === themeId) ?? themes[0];
  const font = exportFonts.find((item) => item.id === fontId) ?? exportFonts[0];
  const blocks = blockOrder.filter((id) => enabledBlockIds.includes(id));
  return (
    <div className="grid place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-7">
      <div
        className="export-poster"
        style={{
          aspectRatio: `${format.width}/${format.height}`,
          maxWidth: compact ? 260 : format.id === "story" ? 390 : 550,
          borderRadius: cardRadius,
          color: theme.text,
          background: format.transparent ? "transparent" : theme.background,
          fontFamily: font.body
        }}
      >
        <div className="export-poster-content">
          <div className="flex items-center justify-between gap-3 text-[clamp(7px,2cqw,12px)] font-semibold tracking-[.28em]">
            <span>STEEP</span>
            <span className="text-[.65em] font-normal tracking-[.2em]">BREW · EXPLORE · SHARE</span>
          </div>
          <div className="export-poster-photo">
            <Image
              src={recipe.coverUrl}
              alt="Recipe poster photograph"
              fill
              sizes="550px"
              className="object-cover"
              style={{
                transform: `scale(${imageZoom / 100})`,
                opacity: cardOpacity / 100
              }}
            />
            <div
              className="absolute inset-0"
              style={{ background: theme.background, opacity: (85 - overlayStrength) / 200 }}
            />
          </div>
          <div className="grid gap-[3cqw]" style={{ fontSize: `${textScale}%` }}>
            {blocks.map((id) => {
              if (id === "hero")
                return (
                  <div key={id}>
                    <h3
                      style={{ fontFamily: font.heading, fontSize: `${(9 * textScale) / 100}cqw` }}
                    >
                      A good cup.
                    </h3>
                    <p className="mt-[2cqw] text-[3.5cqw] font-semibold">{recipe.title}</p>
                    <p className="mt-[1cqw] text-[2cqw]" style={{ color: theme.muted }}>
                      {recipe.method} · {recipe.coffee?.name || recipe.author.displayName}
                    </p>
                  </div>
                );
              if (id === "specs")
                return (
                  <dl className="export-poster-specs" key={id}>
                    {[
                      ["Dose", `${recipe.doseGrams} g`],
                      ["Water", `${recipe.waterGrams} g`],
                      ["Temp", recipe.sourceRecipe?.temperature ?? `${recipe.temperatureCelsius} °C`],
                      ["Time", recipe.sourceRecipe?.drawdown ?? formatDuration(recipe.totalTimeSeconds)]
                    ].map(([label, value]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                );
              if (id === "steps")
                return (
                  <div
                    key={id}
                    className="flex flex-wrap gap-x-[3cqw] gap-y-[1cqw] text-[1.8cqw]"
                    style={{ color: theme.muted }}
                  >
                    {recipe.steps.slice(0, 3).map((step) => (
                      <span key={step.id}>
                        {step.sourceTiming ?? formatDuration(step.startsAtSeconds)} {step.label}
                      </span>
                    ))}
                  </div>
                );
              if (id === "notes")
                return (
                  <p key={id} className="line-clamp-2 text-[2cqw]" style={{ color: theme.muted }}>
                    {recipe.description}
                  </p>
                );
              return (
                <div
                  key={id}
                  className="flex items-end justify-between gap-4 border-t pt-[3cqw] text-[1.8cqw]"
                  style={{ borderColor: theme.muted }}
                >
                  <span>{recipe.flavorNotes.slice(0, 3).join(", ")}</span>
                  <span className="font-semibold tracking-[.2em]">STEEP</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
