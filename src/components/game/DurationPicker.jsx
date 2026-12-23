import { useState } from "react";
import { durationLabel } from "@/lib/format";
import styles from "./game.module.scss";

const PRESETS = [30, 60, 90, 120];
const MIN = 10;
const MAX = 600;
const STEP = 5;
const BUTTON_STEP = 15;

export const DEFAULT_DURATION = 60;

export const clampDuration = (value) =>
  Math.min(MAX, Math.max(MIN, Math.round(value / STEP) * STEP));

export default function DurationPicker({ duration, onChange }) {
  const [opened, setOpened] = useState(false);
  const customOpen = opened || !PRESETS.includes(duration);
  const change = (value) => onChange(clampDuration(value));

  return (
    <fieldset className={`${styles.group} ${styles.stagger}`} style={{ "--i": 2 }}>
      <legend className={styles.groupLegend}>Süre</legend>
      <div className={styles.chipRow}>
        {PRESETS.map((seconds) => {
          const isSelected = duration === seconds && !customOpen;
          return (
            <button
              key={seconds}
              type="button"
              className={`${styles.chip} ${isSelected ? styles.selected : ""}`}
              onClick={() => {
                setOpened(false);
                change(seconds);
              }}
              aria-pressed={isSelected}
            >
              {durationLabel(seconds)}
            </button>
          );
        })}
        <button
          type="button"
          className={`${styles.chip} ${customOpen ? styles.selected : ""}`}
          onClick={() => setOpened(true)}
          aria-expanded={customOpen}
          aria-controls="custom-duration-box"
        >
          ⚙ Özel
        </button>
      </div>

      {customOpen && (
        <div id="custom-duration-box" className={styles.customBox}>
          <button
            type="button"
            className={styles.stepBtn}
            onClick={() => change(duration - BUTTON_STEP)}
            disabled={duration <= MIN}
            aria-label={`${BUTTON_STEP} saniye azalt`}
          >
            −
          </button>
          <div className={styles.sliderWrap}>
            <input
              type="range"
              className={styles.slider}
              min={MIN}
              max={MAX}
              step={STEP}
              value={duration}
              onChange={(event) => change(Number(event.target.value))}
              aria-label="Oyun süresi"
              aria-valuetext={durationLabel(duration)}
              style={{ "--fill": `${((duration - MIN) / (MAX - MIN)) * 100}%` }}
            />
            <div className={styles.sliderScale} aria-hidden="true">
              <span>{durationLabel(MIN)}</span>
              <span className={styles.customValue}>{durationLabel(duration)}</span>
              <span>{durationLabel(MAX)}</span>
            </div>
          </div>
          <button
            type="button"
            className={styles.stepBtn}
            onClick={() => change(duration + BUTTON_STEP)}
            disabled={duration >= MAX}
            aria-label={`${BUTTON_STEP} saniye artır`}
          >
            +
          </button>
        </div>
      )}
    </fieldset>
  );
}
