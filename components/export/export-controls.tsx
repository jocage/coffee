"use client";

import { Download, Image as ImageIcon, Palette, Save, Smartphone } from "lucide-react";
import { useMemo, useState } from "react";
import {
  exportFonts,
  formats,
  themes,
  type ExportBlockId,
  type ExportFontId,
  type ExportFormat,
  type ExportFormatId,
  type ExportTheme,
  type ExportThemeId
} from "@/components/export/export-options";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form";
import type { Recipe } from "@/lib/domain";
import { formatDuration } from "@/lib/format";

export function ExportControls({
  recipe,
  formatId,
  themeId,
  overlayStrength,
  textScale,
  imageZoom,
  cardOpacity,
  cardRadius,
  fontId,
  enabledBlockIds,
  blockOrder,
  onFormatChange,
  onThemeChange,
  onOverlayChange,
  onTextScaleChange,
  onImageZoomChange,
  onCardOpacityChange,
  onCardRadiusChange,
  onFontChange,
  onSaveDraft,
  onSavePreset,
  onLoadPreset,
  onResetDraft
}: {
  recipe: Recipe;
  formatId: ExportFormatId;
  themeId: ExportThemeId;
  overlayStrength: number;
  textScale: number;
  imageZoom: number;
  cardOpacity: number;
  cardRadius: number;
  fontId: ExportFontId;
  enabledBlockIds: ExportBlockId[];
  blockOrder: ExportBlockId[];
  onFormatChange: (formatId: ExportFormatId) => void;
  onThemeChange: (themeId: ExportThemeId) => void;
  onOverlayChange: (value: number) => void;
  onTextScaleChange: (value: number) => void;
  onImageZoomChange: (value: number) => void;
  onCardOpacityChange: (value: number) => void;
  onCardRadiusChange: (value: number) => void;
  onFontChange: (fontId: ExportFontId) => void;
  onSaveDraft: () => void;
  onSavePreset: () => void;
  onLoadPreset: () => void;
  onResetDraft: () => void;
}) {
  const [isRendering, setIsRendering] = useState(false);
  const selectedFormat = useMemo(
    () => formats.find((format) => format.id === formatId) ?? formats[0],
    [formatId]
  );
  const selectedTheme = useMemo(
    () => themes.find((theme) => theme.id === themeId) ?? themes[0],
    [themeId]
  );

  const [exportError, setExportError] = useState("");

  async function exportPng() {
    setExportError("");
    setIsRendering(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = selectedFormat.width;
      canvas.height = selectedFormat.height;
      const context = canvas.getContext("2d");

      if (!context) return;

      await drawRecipeCard(context, recipe, selectedFormat, selectedTheme, enabledBlockIds, {
        overlayStrength,
        textScale,
        imageZoom,
        cardOpacity,
        cardRadius,
        fontId,
        blockOrder
      });
      const link = document.createElement("a");
      link.download = `${recipe.slug}-${selectedFormat.id}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      setExportError("Could not export this poster. Check the photo and try again.");
    } finally {
      setIsRendering(false);
    }
  }

  return (
    <>
      {exportError && (
        <p role="alert" className="text-sm text-[var(--danger)]">
          {exportError}
        </p>
      )}
      <Card>
        <CardTitle>Format</CardTitle>
        <div className="mt-4 grid gap-3">
          {formats.map((format, index) => {
            const Icon = index === 0 ? Smartphone : index === 1 ? ImageIcon : Download;
            return (
              <label
                key={format.id}
                className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border)] p-3"
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-5 w-5 text-[var(--accent)]" aria-hidden />
                  <span>
                    <strong className="block text-sm">{format.label}</strong>
                    <span className="text-xs text-[var(--text-dim)]">{format.detail}</span>
                  </span>
                </span>
                <input
                  type="radio"
                  name="format"
                  checked={format.id === formatId}
                  className="accent-[var(--accent)]"
                  onChange={() => onFormatChange(format.id)}
                />
              </label>
            );
          })}
        </div>
      </Card>

      <Card>
        <CardTitle>Style</CardTitle>
        <div className="mt-4 flex gap-3">
          {themes.map((theme) => (
            <button
              key={theme.id}
              type="button"
              className="focus-ring h-10 w-10 rounded-full border border-[var(--border-strong)] data-[active=true]:ring-2 data-[active=true]:ring-[var(--accent)]"
              style={{ background: theme.accent }}
              aria-label={`${theme.label} theme`}
              data-active={theme.id === themeId}
              title={theme.label}
              onClick={() => onThemeChange(theme.id)}
            />
          ))}
        </div>

        <div className="mt-5 grid gap-4">
          <RangeControl
            id="overlayStrength"
            label="Image overlay"
            value={overlayStrength}
            min={35}
            max={85}
            suffix="%"
            onChange={onOverlayChange}
          />
          <RangeControl
            id="imageZoom"
            label="Image zoom"
            value={imageZoom}
            min={100}
            max={135}
            suffix="%"
            onChange={onImageZoomChange}
          />
          <RangeControl
            id="textScale"
            label="Text scale"
            value={textScale}
            min={85}
            max={115}
            suffix="%"
            onChange={onTextScaleChange}
          />
          <div className="grid grid-cols-2 gap-3">
            <RangeControl
              id="cardOpacity"
              label="Photo opacity"
              value={cardOpacity}
              min={35}
              max={92}
              suffix="%"
              onChange={onCardOpacityChange}
            />
            <RangeControl
              id="cardRadius"
              label="Radius"
              value={cardRadius}
              min={0}
              max={28}
              suffix="px"
              onChange={onCardRadiusChange}
            />
          </div>
          <div>
            <Label htmlFor="fontId">Font style</Label>
            <select
              id="fontId"
              value={fontId}
              className="focus-ring h-11 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              onChange={(event) => onFontChange(event.currentTarget.value as ExportFontId)}
            >
              {exportFonts.map((font) => (
                <option key={font.id} value={font.id}>
                  {font.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <Button
          type="button"
          variant="secondary"
          className="mt-4 w-full"
          icon={<Palette className="h-4 w-4" aria-hidden />}
          onClick={onSavePreset}
        >
          Save preset
        </Button>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Button type="button" variant="ghost" onClick={onLoadPreset}>
            Apply preset
          </Button>
          <Button type="button" variant="ghost" onClick={onResetDraft}>
            Reset
          </Button>
        </div>
      </Card>

      <Button
        type="button"
        size="lg"
        className="w-full"
        icon={<Download className="h-5 w-5" aria-hidden />}
        disabled={isRendering}
        onClick={exportPng}
      >
        {isRendering ? "Rendering..." : "Export PNG"}
      </Button>
      <Button
        type="button"
        variant="secondary"
        className="w-full"
        icon={<Save className="h-4 w-4" aria-hidden />}
        onClick={onSaveDraft}
      >
        Save draft
      </Button>
    </>
  );
}

function RangeControl({
  id,
  label,
  value,
  min,
  max,
  suffix,
  onChange
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  suffix: string;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <Label htmlFor={id} className="mb-0">
          {label}
        </Label>
        <span className="text-xs text-[var(--text-dim)]">
          {value}
          {suffix}
        </span>
      </div>
      <Input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      />
    </div>
  );
}

async function drawRecipeCard(
  context: CanvasRenderingContext2D,
  recipe: Recipe,
  format: ExportFormat,
  theme: ExportTheme,
  enabledBlockIds: ExportBlockId[],
  options: {
    overlayStrength: number;
    textScale: number;
    imageZoom: number;
    cardOpacity: number;
    cardRadius: number;
    fontId: ExportFontId;
    blockOrder: ExportBlockId[];
  }
) {
  const { width, height } = format;
  const font = exportFonts.find((item) => item.id === options.fontId) ?? exportFonts[0];
  const blocks = options.blockOrder.filter((id) => enabledBlockIds.includes(id));
  const margin = width * 0.07;
  const gap = width * 0.03;
  const scale = options.textScale / 100;
  context.clearRect(0, 0, width, height);
  context.save();
  roundedRect(context, 0, 0, width, height, (options.cardRadius * width) / 550);
  context.clip();
  if (!format.transparent) {
    context.fillStyle = theme.background;
    context.fillRect(0, 0, width, height);
  }
  context.fillStyle = theme.text;
  context.font = `700 ${width * 0.022}px ${font.body}`;
  context.fillText("S T E E P", margin, margin + width * 0.02);
  context.font = `400 ${width * 0.012}px ${font.body}`;
  context.textAlign = "right";
  context.fillText("BREW · EXPLORE · SHARE", width - margin, margin + width * 0.02);
  context.textAlign = "left";
  const blockHeights = {
    hero: width * 0.21 * scale,
    specs: width * 0.065,
    steps: width * 0.05,
    notes: width * 0.06,
    footer: width * 0.06
  };
  const textHeight = blocks.reduce((sum, id) => sum + blockHeights[id] + gap, 0);
  const photoY = margin + width * 0.06;
  const photoHeight = Math.max(height * 0.22, height - photoY - margin - textHeight - gap);
  const image = await loadImage(recipe.coverUrl);
  if (image) {
    context.save();
    context.beginPath();
    context.rect(0, photoY, width, photoHeight);
    context.clip();
    context.globalAlpha = options.cardOpacity / 100;
    drawCoverImage(context, image, 0, photoY, width, photoHeight, options.imageZoom);
    context.restore();
    context.save();
    context.globalAlpha = (85 - options.overlayStrength) / 200;
    context.fillStyle = theme.background;
    context.fillRect(0, photoY, width, photoHeight);
    context.restore();
  }
  let y = photoY + photoHeight + gap;
  const fitText = (
    text: string,
    x: number,
    baseline: number,
    maxWidth: number,
    size: number,
    family: string,
    weight = 400
  ) => {
    context.font = `${weight} ${size}px ${family}`;
    while (context.measureText(text).width > maxWidth && size > 10) {
      size -= 1;
      context.font = `${weight} ${size}px ${family}`;
    }
    context.fillText(text, x, baseline);
  };
  for (const id of blocks) {
    if (id === "hero") {
      context.fillStyle = theme.text;
      fitText(
        "A good cup.",
        margin,
        y + width * 0.085 * scale,
        width - margin * 2,
        width * 0.09 * scale,
        font.heading,
        700
      );
      fitText(
        recipe.title,
        margin,
        y + width * 0.14 * scale,
        width - margin * 2,
        width * 0.035 * scale,
        font.body,
        700
      );
      context.fillStyle = theme.muted;
      fitText(
        `${recipe.method} · ${recipe.coffee?.name || recipe.author.displayName}`,
        margin,
        y + width * 0.18 * scale,
        width - margin * 2,
        width * 0.02,
        font.body
      );
    } else if (id === "specs") {
      const metrics = [
        ["DOSE", `${recipe.doseGrams} g`],
        ["WATER", `${recipe.waterGrams} g`],
        ["TEMP", recipe.sourceRecipe?.temperature ?? `${recipe.temperatureCelsius} °C`],
        ["TIME", recipe.sourceRecipe?.drawdown ?? formatDuration(recipe.totalTimeSeconds)]
      ];
      metrics.forEach(([label, value], index) => {
        const x = margin + (index * (width - margin * 2)) / 4;
        context.fillStyle = theme.muted;
        context.font = `400 ${width * 0.016}px ${font.body}`;
        context.fillText(label, x, y + width * 0.017);
        context.fillStyle = theme.text;
        context.font = `400 ${width * 0.025}px ${font.body}`;
        context.fillText(value, x, y + width * 0.055);
      });
    } else if (id === "steps") {
      context.fillStyle = theme.muted;
      fitText(
        recipe.steps
          .slice(0, 3)
          .map((step) => `${step.sourceTiming ?? formatDuration(step.startsAtSeconds)} ${step.label}`)
          .join("    "),
        margin,
        y + width * 0.025,
        width - margin * 2,
        width * 0.018,
        font.body
      );
    } else if (id === "notes") {
      context.fillStyle = theme.muted;
      fitText(
        recipe.description,
        margin,
        y + width * 0.025,
        width - margin * 2,
        width * 0.02,
        font.body
      );
    } else {
      context.strokeStyle = theme.muted;
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(margin, y);
      context.lineTo(width - margin, y);
      context.stroke();
      context.fillStyle = theme.text;
      fitText(
        recipe.flavorNotes.slice(0, 3).join(", "),
        margin,
        y + width * 0.04,
        width * 0.65,
        width * 0.018,
        font.body
      );
      context.textAlign = "right";
      context.font = `700 ${width * 0.02}px ${font.body}`;
      context.fillText("S T E E P", width - margin, y + width * 0.04);
      context.textAlign = "left";
    }
    y += blockHeights[id] + gap;
  }
  context.restore();
}

async function loadImage(src: string) {
  if (!src) {
    return null;
  }

  return new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

function drawCoverImage(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
  zoom: number
) {
  const imageRatio = image.naturalWidth / image.naturalHeight;
  const targetRatio = width / height;
  const zoomFactor = zoom / 100;
  const baseSourceWidth =
    imageRatio > targetRatio ? image.naturalHeight * targetRatio : image.naturalWidth;
  const baseSourceHeight =
    imageRatio > targetRatio ? image.naturalHeight : image.naturalWidth / targetRatio;
  const sourceWidth = baseSourceWidth / zoomFactor;
  const sourceHeight = baseSourceHeight / zoomFactor;
  const sourceX = (image.naturalWidth - sourceWidth) / 2;
  const sourceY = (image.naturalHeight - sourceHeight) / 2;

  context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height);
}

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}
