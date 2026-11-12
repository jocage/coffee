"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { QuickLogSheet } from "@/components/brews/quick-log-sheet";
import type { CoffeeBean, Recipe, Visibility } from "@/lib/domain";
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

export function LiveBrewMode({
  recipe,
  coffees,
  defaultVisibility
}: {
  recipe: Recipe;
  coffees: CoffeeBean[];
  defaultVisibility: Visibility;
}) {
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
  const [logDismissed, setLogDismissed] = useState(false);
  const [logRequested, setLogRequested] = useState(false);
  const buzzedFor = useRef<string | null>(null);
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
          JSON.stringify({
            ...next,
            dose,
            water,
            temperature,
            grind,
            total: recipe.totalTimeSeconds,
            pausedAt: next.running ? null : Date.now()
          })
        );
      } catch {
        /* Timer works even when storage is unavailable. */
      }
    },
    [storageKey, dose, water, temperature, grind, recipe.totalTimeSeconds]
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
    setLogDismissed(false);
    setLogRequested(false);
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
  // Keep the screen on while pouring; re-acquire when the tab becomes visible again.
  useEffect(() => {
    if (!timer.running || stage !== "brewing" || complete) return;
    if (!("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    const request = async () => {
      try {
        const next = await navigator.wakeLock.request("screen");
        if (cancelled) await next.release();
        else lock = next;
      } catch {
        /* Wake lock is a convenience; the timer works without it. */
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void request();
    };
    void request();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      void lock?.release().catch(() => undefined);
    };
  }, [timer.running, stage, complete]);

  const secondsToNext = state.nextStep ? state.nextStep.startsAtSeconds - elapsedSeconds : null;
  const nextSoon = timer.running && secondsToNext !== null && secondsToNext <= 3;
  // A short buzz three seconds before each pour, where the device supports it.
  useEffect(() => {
    if (!nextSoon || !state.nextStep || buzzedFor.current === state.nextStep.id) return;
    buzzedFor.current = state.nextStep.id;
    try {
      navigator.vibrate?.(60);
    } catch {
      /* Not every browser allows vibration. */
    }
  }, [nextSoon, state.nextStep]);
  const previousStep = stepIndex > 0 ? adjustedRecipe.steps[stepIndex - 1] : null;
  const pourDelta = state.currentStep
    ? state.currentStep.cumulativeWaterGrams - (previousStep?.cumulativeWaterGrams ?? 0)
    : 0;
  const logOpen = stage === "brewing" && ((complete && !logDismissed) || logRequested);
  const clearStoredTimer = () => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      /* Nothing stored. */
    }
  };
  const finishQuery = new URLSearchParams({
    recipeId: recipe.id,
    dose: String(dose),
    water: String(water),
    temperature: String(temperature),
    grind,
    time: String(elapsedSeconds)
  });
  return (
    <div className="brew-experience st-brew">
      <div className="st-brew__top">
        <Link href={`/recipes/${recipe.id}`} className="st-icon-btn" aria-label="Back to recipe">
          <ArrowLeft size={21} aria-hidden />
        </Link>
        <div className="st-brew__recipe">
          <span className="st-brew__photo">
            <Image src={recipe.coverUrl} alt="" fill sizes="36px" className="object-cover" />
          </span>
          <span className="min-w-0">
            <span className="st-brew__title">{recipe.title}</span>
            <span className="st-cap">
              {stage === "setup"
                ? "Set up"
                : complete
                  ? "Done"
                  : timer.running
                    ? "Brewing"
                    : "Paused"}
            </span>
          </span>
        </div>
        <span className="w-12" aria-hidden />
      </div>
      {stage === "setup" ? (
        <fieldset disabled={!ready} aria-busy={!ready} className="st-setup page-transition">
          <h1>Set up your brew.</h1>
          <p className="st-setup__lead">
            Changing dose or water rescales every pour. Recipe: {recipe.doseGrams} g ·{" "}
            {recipe.waterGrams} g · {recipe.temperatureCelsius}°C.
          </p>
          <div className="st-setup__grid">
            <SetupControl
              id="brew-dose"
              label="Dose"
              unit="g"
              value={dose}
              min={1}
              max={80}
              step={0.5}
              onChange={setDose}
            />
            <SetupControl
              id="brew-water"
              label="Water"
              unit="g"
              value={water}
              min={20}
              max={1500}
              step={10}
              onChange={setWater}
            />
            <SetupControl
              id="brew-temperature"
              label="Temperature"
              unit="°C"
              value={temperature}
              min={60}
              max={100}
              step={1}
              onChange={setTemperature}
            />
            <div className="st-field">
              <label htmlFor="brew-grind" className="st-cap">
                Grind · {recipe.grindLabel}
              </label>
              <input
                id="brew-grind"
                className="st-input"
                value={grind}
                onChange={(event) => setGrind(event.target.value)}
              />
            </div>
          </div>
          <p className="st-setup__ratio st-cap">
            Ratio 1:{dose > 0 ? Math.round((water / dose) * 10) / 10 : "—"} ·{" "}
            {adjustedRecipe.steps.length} steps · {formatDuration(recipe.totalTimeSeconds)}
          </p>
          <div className="st-actionbar">
            <button
              type="button"
              className="st-btn st-btn--primary st-btn--block"
              onClick={() => {
                reset();
                setStage("brewing");
              }}
            >
              <Play size={18} fill="currentColor" aria-hidden />
              Begin
            </button>
          </div>
        </fieldset>
      ) : (
        <div className="st-pour-layout">
          <section className="st-pour" aria-label="Pour timer">
            <div className="st-pour__head">
              <span className="st-cap">
                {complete ? "Brew complete" : `Step ${stepIndex + 1} of ${recipe.steps.length}`}
              </span>
              <dl className="st-pour__specs">
                <div>
                  <dt className="sr-only">Dose</dt>
                  <dd>{dose} g</dd>
                </div>
                <div>
                  <dt className="sr-only">Water</dt>
                  <dd>{water} g</dd>
                </div>
                <div>
                  <dt className="sr-only">Temperature</dt>
                  <dd>{temperature}°C</dd>
                </div>
              </dl>
            </div>
            <div className="brew-phase" key={complete ? "complete" : state.currentStep?.id}>
              <h2 className="st-pour__step">
                {complete ? "Enjoy your coffee." : state.currentStep?.label}
              </h2>
              <p className="st-pour__clock" role="timer" aria-label="Elapsed brew time">
                {formatDuration(elapsedSeconds)}
                <small>/ {formatDuration(recipe.totalTimeSeconds)}</small>
              </p>
              <p className="brew-water st-pour__now">
                {complete ? "Total " : "Pour to "}
                <strong>
                  {complete ? water : (state.currentStep?.cumulativeWaterGrams ?? 0)} g
                </strong>
              </p>
              <p className="st-pour__hint">
                {complete
                  ? "Notice the aroma, the sweetness, the finish."
                  : [
                      state.currentStep?.instruction || state.currentStep?.cue,
                      pourDelta > 0 ? `+${pourDelta} g on the scale.` : null
                    ]
                      .filter(Boolean)
                      .join(" ")}
              </p>
            </div>
            <div
              className="st-bar"
              role="progressbar"
              aria-label="Brew progress"
              aria-valuemin={0}
              aria-valuemax={recipe.totalTimeSeconds}
              aria-valuenow={elapsedSeconds}
              aria-valuetext={`${formatDuration(elapsedSeconds)} of ${formatDuration(recipe.totalTimeSeconds)}`}
            >
              <span
                className="st-bar__fill"
                style={{
                  transform: `scaleX(${Math.min(1, elapsedSeconds / Math.max(1, recipe.totalTimeSeconds))})`
                }}
              />
              {adjustedRecipe.steps.slice(1).map((step) => (
                <span
                  key={step.id}
                  className="st-bar__tick"
                  style={{
                    left: `${(step.startsAtSeconds / Math.max(1, recipe.totalTimeSeconds)) * 100}%`
                  }}
                />
              ))}
            </div>
            {!complete && state.nextStep ? (
              <div className="st-pour__next" data-soon={nextSoon || undefined}>
                <span className="st-muted">
                  Next at {formatDuration(state.nextStep.startsAtSeconds)}
                </span>
                <span>
                  <b>{state.nextStep.label}</b> → {state.nextStep.cumulativeWaterGrams} g
                </span>
              </div>
            ) : null}
            <div className="st-pour__controls">
              <button
                type="button"
                className="st-pour__side"
                aria-label="Reset timer"
                onClick={reset}
              >
                <RotateCcw size={20} aria-hidden />
              </button>
              {complete ? (
                <button
                  type="button"
                  className="st-pour__main"
                  aria-label="Save to journal"
                  onClick={() => {
                    setLogDismissed(false);
                    setLogRequested(true);
                  }}
                >
                  <Check size={30} aria-hidden />
                </button>
              ) : (
                <button
                  type="button"
                  className="st-pour__main"
                  data-running={timer.running || undefined}
                  aria-label={timer.running ? "Pause" : "Resume"}
                  onClick={pauseOrResume}
                >
                  {timer.running ? (
                    <Pause size={30} fill="currentColor" aria-hidden />
                  ) : (
                    <Play size={30} fill="currentColor" aria-hidden />
                  )}
                </button>
              )}
              <button
                type="button"
                className="st-pour__side"
                aria-label="Skip step"
                onClick={skipStep}
                disabled={!state.nextStep || complete}
              >
                <SkipForward size={20} aria-hidden />
              </button>
            </div>
            {!complete ? (
              <Link
                href={`/brews/new?${finishQuery}`}
                className="st-link st-pour__finish"
                onClick={() => {
                  setTimer({ baseElapsed: elapsedSeconds, startedAt: null, running: false });
                  clearStoredTimer();
                }}
              >
                Finish & log brew
                <ArrowRight size={16} aria-hidden />
              </Link>
            ) : null}
          </section>
          <ol className="st-steps" aria-label="Recipe steps">
            {adjustedRecipe.steps.map((step, index) => (
              <li
                key={step.id}
                className="st-step"
                data-state={
                  complete || index < stepIndex ? "done" : index === stepIndex ? "now" : undefined
                }
                aria-current={!complete && index === stepIndex ? "step" : undefined}
              >
                <span className="st-step__t">{formatDuration(step.startsAtSeconds)}</span>
                <span className="st-step__dot" aria-hidden />
                <span className="min-w-0">
                  <span className="st-step__name">{step.label}</span>
                  {step.instruction ? (
                    <span className="st-step__text">{step.instruction}</span>
                  ) : null}
                </span>
                <span className="st-step__g">{step.cumulativeWaterGrams} g</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      {logOpen ? (
        <QuickLogSheet
          recipe={adjustedRecipe}
          elapsedSeconds={elapsedSeconds}
          coffees={coffees}
          defaultVisibility={defaultVisibility}
          detailsHref={`/brews/new?${finishQuery}`}
          onSubmit={clearStoredTimer}
          onClose={() => {
            setLogDismissed(true);
            setLogRequested(false);
          }}
        />
      ) : null}
    </div>
  );
}

function SetupControl({
  id,
  label,
  unit,
  value,
  min,
  max,
  step,
  onChange
}: {
  id: string;
  label: string;
  unit: string;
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
    <div className="st-field">
      <label htmlFor={id} className="st-cap">
        {label} · {unit}
      </label>
      <div className="st-stepper">
        <button
          type="button"
          aria-label={`Decrease ${label.toLowerCase()}`}
          onClick={() => update(value - step)}
          disabled={value <= min}
        >
          <Minus size={20} aria-hidden />
        </button>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => update(event.target.valueAsNumber)}
        />
        <button
          type="button"
          aria-label={`Increase ${label.toLowerCase()}`}
          onClick={() => update(value + step)}
          disabled={value >= max}
        >
          <Plus size={20} aria-hidden />
        </button>
      </div>
    </div>
  );
}
