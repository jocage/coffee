"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  Coffee,
  Droplets,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  Thermometer
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Recipe } from "@/lib/domain";
import { formatDuration } from "@/lib/format";
import { getBrewTimerState } from "@/modules/brews/timer";
import { scaleRecipeSteps } from "@/modules/recipes/recipe-math";

type PersistedTimer = {
  baseElapsed: number;
  startedAt: number | null;
  running: boolean;
  dose?: number;
  water?: number;
  temperature?: number;
  grind?: string;
};

export function LiveBrewMode({ recipe }: { recipe: Recipe }) {
  // Keep the existing key so an in-progress brew survives the redesign.
  const storageKey = `coffee-journey:brew-timer:${recipe.id}`;
  const [ready, setReady] = useState(false);
  const [stage, setStage] = useState<"setup" | "brewing">("setup");
  const [dose, setDose] = useState(recipe.doseGrams);
  const [water, setWater] = useState(recipe.waterGrams);
  const [temperature, setTemperature] = useState(recipe.temperatureCelsius);
  const [grind, setGrind] = useState(recipe.grindSetting);
  const [timer, setTimer] = useState<PersistedTimer>({
    baseElapsed: 0,
    startedAt: null,
    running: false
  });
  const [now, setNow] = useState(0);
  const adjustedRecipe = useMemo(
    () => ({
      ...recipe,
      doseGrams: dose,
      waterGrams: water,
      temperatureCelsius: temperature,
      grindSetting: grind,
      steps: scaleRecipeSteps(recipe.steps, recipe.waterGrams, water)
    }),
    [recipe, dose, water, temperature, grind]
  );
  const elapsedSeconds = Math.min(
    recipe.totalTimeSeconds,
    Math.max(
      0,
      Math.floor(
        timer.baseElapsed + (timer.running && timer.startedAt ? (now - timer.startedAt) / 1000 : 0)
      )
    )
  );
  const state = getBrewTimerState(adjustedRecipe, elapsedSeconds);
  const complete = elapsedSeconds >= recipe.totalTimeSeconds;
  const stepIndex = adjustedRecipe.steps.findIndex((step) => step.id === state.currentStep?.id);
  const persist = useCallback(
    (next: PersistedTimer) => {
      setTimer(next);
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({ ...next, dose, water, temperature, grind })
        );
      } catch {
        /* Timer works even when storage is unavailable. */
      }
    },
    [storageKey, dose, water, temperature, grind]
  );
  const pauseOrResume = useCallback(() => {
    const currentTime = Date.now();
    setNow(currentTime);
    persist({
      baseElapsed: elapsedSeconds,
      startedAt: timer.running ? null : currentTime,
      running: !timer.running
    });
  }, [elapsedSeconds, timer.running, persist]);
  const reset = useCallback(() => {
    setNow(Date.now());
    persist({ baseElapsed: 0, startedAt: Date.now(), running: true });
  }, [persist]);
  const skipStep = useCallback(() => {
    if (!state.nextStep) return;
    setNow(Date.now());
    persist({ baseElapsed: state.nextStep.startsAtSeconds, startedAt: Date.now(), running: true });
  }, [persist, state.nextStep]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setReady(true);
      try {
        const saved = localStorage.getItem(storageKey);
        if (!saved) return;
        const parsed = JSON.parse(saved) as PersistedTimer;
        if (
          !Number.isFinite(parsed.baseElapsed) ||
          typeof parsed.running !== "boolean" ||
          (parsed.startedAt !== null && !Number.isFinite(parsed.startedAt))
        )
          return;
        const elapsed =
          parsed.baseElapsed +
          (parsed.running && parsed.startedAt ? (Date.now() - parsed.startedAt) / 1000 : 0);
        if (elapsed >= recipe.totalTimeSeconds) {
          localStorage.removeItem(storageKey);
          return;
        }
        const validNumber = (value: unknown, min: number, max: number): value is number =>
          typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
        if (validNumber(parsed.dose, 1, 80)) setDose(parsed.dose);
        if (validNumber(parsed.water, 20, 1500)) setWater(parsed.water);
        if (validNumber(parsed.temperature, 60, 100)) setTemperature(parsed.temperature);
        if (typeof parsed.grind === "string") setGrind(parsed.grind);
        setTimer(parsed);
        setNow(Date.now());
        setStage("brewing");
      } catch {
        /* Start with recipe defaults if storage cannot be restored. */
      }
    }, 0);
    return () => clearTimeout(timeout);
  }, [storageKey, recipe.totalTimeSeconds]);
  useEffect(() => {
    if (!timer.running || stage !== "brewing" || complete) return;
    const tick = () => setNow(Date.now());
    const interval = setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [timer.running, stage, complete]);
  useEffect(() => {
    if (stage !== "brewing") return;
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.target instanceof HTMLElement &&
        (event.target.matches("input, textarea, select, button, a") ||
          event.target.isContentEditable)
      )
        return;
      if (event.code === "Space" && !complete) {
        event.preventDefault();
        pauseOrResume();
      }
      if (event.key.toLowerCase() === "r") reset();
      if (event.key === "ArrowRight" && !complete) skipStep();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stage, complete, pauseOrResume, reset, skipStep]);

  const finishQuery = new URLSearchParams({
    recipeId: recipe.id,
    dose: String(dose),
    water: String(water),
    temperature: String(temperature),
    grind,
    time: String(elapsedSeconds)
  });
  return (
    <div className="brew-experience">
      <div className="brew-header">
        <Link href={`/recipes/${recipe.id}`} className="icon-link" aria-label="Back to recipe">
          <ArrowLeft size={21} />
        </Link>
        <span className="text-[10px] uppercase tracking-[.18em] text-[var(--text-muted)]">
          {stage === "setup"
            ? "Make it your own"
            : complete
              ? "A good cup."
              : "A moment to slow down"}
        </span>
        <span className="w-9" />
      </div>
      <div className={stage === "setup" ? "setup-panel" : ""}>
        <div className="brew-recipe mb-7">
          <div className="brew-recipe-photo">
            <Image src={recipe.coverUrl} alt="" fill sizes="54px" className="object-cover" />
          </div>
          <div>
            <p className="text-sm font-semibold">{recipe.title}</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {recipe.method} · {recipe.grindLabel}
            </p>
          </div>
        </div>
        {stage === "setup" ? (
          <fieldset disabled={!ready} aria-busy={!ready} className="page-transition">
            <h1>
              Set up
              <br />
              your brew.
            </h1>
            <SetupControl
              id="brew-dose"
              label="Dose (coffee) · g"
              value={dose}
              min={1}
              max={80}
              step={0.5}
              onChange={setDose}
            />
            <SetupControl
              id="brew-water"
              label="Water · g"
              value={water}
              min={20}
              max={1500}
              step={10}
              onChange={setWater}
            />
            <SetupControl
              id="brew-temperature"
              label="Water temperature · °C"
              value={temperature}
              min={60}
              max={100}
              step={1}
              onChange={setTemperature}
            />
            <div className="setup-control">
              <label htmlFor="brew-grind">Grind setting · {recipe.grindLabel}</label>
              <input
                id="brew-grind"
                className="focus-ring w-full bg-transparent text-xl"
                value={grind}
                onChange={(event) => setGrind(event.target.value)}
              />
            </div>
            <Button
              className="mt-5 w-full"
              size="lg"
              onClick={() => {
                reset();
                setStage("brewing");
              }}
            >
              Begin
              <ArrowRight size={17} aria-hidden />
            </Button>
          </fieldset>
        ) : (
          <>
            <div className="brew-stage">
              <div>
                <div className="brew-phase" key={complete ? "complete" : state.currentStep?.id}>
                  <p className="text-xs text-[var(--text-muted)]">
                    {complete ? "Brew complete" : `Phase ${stepIndex + 1} / ${recipe.steps.length}`}
                  </p>
                  <h2 className="mt-2">
                    {complete ? "Enjoy your coffee." : state.currentStep?.label}
                  </h2>
                </div>
                <p className="brew-clock" role="timer" aria-label="Elapsed brew time">
                  {formatDuration(elapsedSeconds).padStart(5, "0")}
                </p>
                <div className="phase-dots" aria-label="Brew progress">
                  {adjustedRecipe.steps.map((step, index) => (
                    <div className="phase-dot" key={step.id}>
                      <span
                        style={{
                          transform: `scaleX(${index < stepIndex || complete ? 1 : index === stepIndex ? 1 - state.remainingInStep / Math.max(1, (step.endsAtSeconds ?? state.nextStep?.startsAtSeconds ?? recipe.totalTimeSeconds) - step.startsAtSeconds) : 0})`
                        }}
                      />
                    </div>
                  ))}
                </div>
                <div className="brew-water">
                  <strong>
                    {complete ? water : (state.currentStep?.cumulativeWaterGrams ?? 0)} g
                  </strong>
                  <span>/ {water} g water target</span>
                </div>
                <p
                  className="text-sm leading-6 text-[var(--text-muted)]"
                  key={`cue-${state.currentStep?.id}`}
                >
                  {complete
                    ? "Take a moment. Notice the aroma, the sweetness, the finish."
                    : state.currentStep?.instruction || state.currentStep?.cue}
                </p>
                <dl className="brew-specs border-t border-[var(--border)] pt-5">
                  <div>
                    <dt>
                      <Thermometer size={14} />
                      {temperature} °C
                    </dt>
                    <dd>Temperature</dd>
                  </div>
                  <div>
                    <dt>
                      <Coffee size={14} />
                      {dose} g
                    </dt>
                    <dd>Dose</dd>
                  </div>
                  <div>
                    <dt>
                      <Droplets size={14} />
                      {water} g
                    </dt>
                    <dd>Total water</dd>
                  </div>
                </dl>
                <div className="brew-controls">
                  <Button variant="secondary" size="icon" aria-label="Reset timer" onClick={reset}>
                    <RotateCcw size={18} />
                  </Button>
                  <Button
                    className="brew-play"
                    data-running={timer.running && !complete}
                    aria-label={complete ? "Brew complete" : timer.running ? "Pause" : "Resume"}
                    disabled={complete}
                    onClick={pauseOrResume}
                  >
                    {complete ? (
                      <Check size={30} />
                    ) : timer.running ? (
                      <Pause size={30} fill="currentColor" />
                    ) : (
                      <Play size={30} fill="currentColor" />
                    )}
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label="Skip step"
                    onClick={skipStep}
                    disabled={!state.nextStep || complete}
                  >
                    <SkipForward size={18} />
                  </Button>
                </div>
                <Link href={`/brews/new?${finishQuery}`} className="mt-7 block text-center">
                  <Button
                    variant={complete ? "primary" : "ghost"}
                    className={complete ? "w-full" : ""}
                    onClick={() => {
                      setTimer({ baseElapsed: elapsedSeconds, startedAt: null, running: false });
                      try {
                        localStorage.removeItem(storageKey);
                      } catch {
                        /* Local state is already paused. */
                      }
                    }}
                  >
                    {complete ? "How was it? Save to journal" : "Finish & log brew"}
                    <ArrowRight size={16} />
                  </Button>
                </Link>
              </div>
              <div className="brew-visual">
                <Image
                  src={recipe.coverUrl}
                  alt={`${recipe.method} brewing`}
                  fill
                  priority
                  sizes="(max-width:767px) 90vw, 40vw"
                />
                {timer.running && !complete && <span className="pour-stream" aria-hidden />}
              </div>
            </div>
            <ol className="brew-timeline">
              {adjustedRecipe.steps.map((step, index) => (
                <li
                  key={step.id}
                  aria-current={!complete && index === stepIndex ? "step" : undefined}
                >
                  <span>{formatDuration(step.startsAtSeconds)}</span>
                  <span>
                    <strong>{step.label}</strong>
                    <span className="block mt-1 opacity-75">{step.instruction}</span>
                  </span>
                  <span>{step.cumulativeWaterGrams} g</span>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </div>
  );
}

function SetupControl({
  id,
  label,
  value,
  min,
  max,
  step,
  onChange
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  const update = (next: number) =>
    onChange(
      Math.round(Math.min(max, Math.max(min, Number.isFinite(next) ? next : min)) * 10) / 10
    );
  return (
    <div className="setup-control">
      <label htmlFor={id}>{label}</label>
      <div className="setup-value">
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => update(event.target.valueAsNumber)}
        />
        <div className="setup-stepper">
          <button
            type="button"
            aria-label={`Decrease ${label}`}
            onClick={() => update(value - step)}
            disabled={value <= min}
          >
            <Minus size={17} />
          </button>
          <button
            type="button"
            aria-label={`Increase ${label}`}
            onClick={() => update(value + step)}
            disabled={value >= max}
          >
            <Plus size={17} />
          </button>
        </div>
      </div>
      <input
        type="range"
        aria-label={`${label} slider`}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => update(event.target.valueAsNumber)}
      />
    </div>
  );
}
