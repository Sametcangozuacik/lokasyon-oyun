"use client";

import { useEffect, useReducer } from "react";
import DurationPicker, {
  clampDuration,
  DEFAULT_DURATION,
} from "@/components/game/DurationPicker";
import {
  Confetti,
  GameHead,
  GameShell,
  HowTo,
  Hud,
  LevelPicker,
  ResultActions,
  ResultGrid,
  ResultScore,
  SoundButton,
  StartRow,
  TimeBar,
} from "@/components/game/GameParts";
import gameStyles from "@/components/game/game.module.scss";
import { clockLabel, durationLabel } from "@/lib/format";
import { randomInt, shuffle } from "@/lib/random";
import { recordSlot, saveRecord, settingsKey, useRecords } from "@/lib/records";
import { useSound } from "@/lib/sound";
import { useStoredJSON, writeJSON } from "@/lib/storage";
import { useCountdown } from "@/lib/useCountdown";
import styles from "./target-number.module.scss";

const GAME_ID = "hedef-sayi";
const NO_SETTINGS = {};
const CELL_COUNT = 16;
const POINTS_PER_CELL = 5;

const LEVELS = [
  { key: "kolay", label: "Kolay", range: "2 – 3 kutu", max: 9, minPick: 2, maxPick: 3 },
  { key: "orta", label: "Orta", range: "3 – 4 kutu", max: 15, minPick: 3, maxPick: 4 },
  { key: "zor", label: "Zor", range: "3 – 5 kutu", max: 30, minPick: 3, maxPick: 5 },
];

const HOW_TO = [
  "Kutulara dokun; seçtiklerinin toplamı hedefe eşit olunca puan alırsın.",
  "Seçtiğin kutuya tekrar dokunursan seçimden çıkar.",
  "Hedefi aşarsan seçimin sıfırlanır.",
  "Kullandığın her kutu 5 puan. Daha çok kutuyla ulaşırsan daha çok kazanırsın.",
];

/** Hedef, tahtadaki kutulardan seçildiği için her zaman çözülebilir. */
function createTarget(cells, level) {
  return shuffle(cells)
    .slice(0, randomInt(level.minPick, level.maxPick))
    .reduce((sum, value) => sum + value, 0);
}

function createBoard(level) {
  const cells = Array.from({ length: CELL_COUNT }, () => randomInt(1, level.max));
  return { cells, target: createTarget(cells, level) };
}

/** Kullanılan kutuları yeni sayılarla değiştirir. */
function refillBoard(cells, used, level) {
  const next = cells.map((value, i) => (used.includes(i) ? randomInt(1, level.max) : value));
  return { cells: next, target: createTarget(next, level) };
}

const INITIAL_STATE = {
  phase: "menu", // menu | playing | over
  cells: [],
  target: 0,
  selected: [],
  score: 0,
  solved: 0,
  missed: 0,
  message: null, // { id, text, isError }
  previousBest: 0,
};

const withMessage = (state, text, isError) => ({
  ...state,
  selected: [],
  message: { id: (state.message?.id ?? 0) + 1, text, isError },
});

function reducer(state, action) {
  switch (action.type) {
    case "start":
      return {
        ...INITIAL_STATE,
        ...action.board,
        phase: "playing",
        previousBest: action.previousBest,
      };
    case "select":
      return { ...state, selected: action.selected, message: null };
    case "solved": {
      const earned = action.count * POINTS_PER_CELL;
      return {
        ...withMessage(state, `Harika! +${earned}`, false),
        ...action.board,
        score: state.score + earned,
        solved: state.solved + 1,
      };
    }
    case "missed":
      return {
        ...withMessage(state, `${action.sum} oldu, hedefi aştın`, true),
        missed: state.missed + 1,
      };
    case "newTarget":
      return { ...withMessage(state, "Yeni hedef", false), target: action.target };
    case "over":
      return { ...state, phase: "over" };
    case "menu":
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default function TargetNumberGame() {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const { phase, cells, target, selected, score, solved, missed, message } = state;
  const { soundOn, toggleSound, playSound } = useSound();

  const settings = useStoredJSON(settingsKey(GAME_ID), NO_SETTINGS);
  const level = LEVELS.find(({ key }) => key === settings.level) ?? LEVELS[0];
  const duration = clampDuration(Number(settings.duration) || DEFAULT_DURATION);
  const slot = recordSlot(level.key, duration);
  const best = useRecords(GAME_ID)[slot] || 0;
  const isNewRecord = phase === "over" && score > state.previousBest;
  const sum = selected.reduce((total, i) => total + cells[i], 0);

  const { timeLeft, reset } = useCountdown({
    running: phase === "playing",
    onEnd: () => {
      playSound("over");
      dispatch({ type: "over" });
    },
  });

  useEffect(() => {
    if (phase === "over") saveRecord(GAME_ID, slot, score);
  }, [phase, slot, score]);

  const saveSettings = (changes) =>
    writeJSON(settingsKey(GAME_ID), { level: level.key, duration, ...changes });

  const start = () => {
    reset(duration);
    dispatch({ type: "start", board: createBoard(level), previousBest: best });
  };

  const toggleCell = (index) => {
    if (selected.includes(index)) {
      dispatch({ type: "select", selected: selected.filter((i) => i !== index) });
      return;
    }

    const nextSelected = [...selected, index];
    const nextSum = sum + cells[index];
    if (nextSum < target) {
      playSound("tick");
      dispatch({ type: "select", selected: nextSelected });
    } else if (nextSum === target) {
      playSound("correct");
      dispatch({
        type: "solved",
        count: nextSelected.length,
        board: refillBoard(cells, nextSelected, level),
      });
    } else {
      playSound("wrong");
      dispatch({ type: "missed", sum: nextSum });
    }
  };

  if (phase === "menu") {
    return (
      <GameShell tone="blue" symbols={["+", "="]}>
        <section className={gameStyles.card} aria-labelledby="game-title">
          <GameHead
            titleId="game-title"
            icon="🎲"
            title="Hedef Sayı"
            float
            action={<SoundButton soundOn={soundOn} onToggle={toggleSound} />}
          >
            Toplamı hedef sayıya eşit olan kutuları bul
          </GameHead>
          <LevelPicker
            levels={LEVELS}
            selected={level.key}
            onSelect={(key) => saveSettings({ level: key })}
          />
          <DurationPicker
            duration={duration}
            onChange={(value) => saveSettings({ duration: value })}
          />
          <StartRow best={best} onStart={start} />
          <HowTo items={HOW_TO} />
        </section>
      </GameShell>
    );
  }

  if (phase === "over") {
    return (
      <GameShell tone="blue" symbols={["+", "="]}>
        <section className={gameStyles.card} aria-labelledby="result-title">
          {isNewRecord && <Confetti />}
          <GameHead
            titleId="result-title"
            icon={isNewRecord ? "🏆" : "⏱"}
            title={isNewRecord ? "Yeni Rekor!" : "Süre Doldu!"}
            trophy={isNewRecord}
          >
            {level.label} · {durationLabel(duration)}
          </GameHead>
          <ResultScore score={score} />
          <ResultGrid
            items={[
              { label: "Bulunan Hedef", value: solved },
              { label: "Aşılan Hedef", value: missed },
              { label: "Rekor", value: Math.max(best, score) },
            ]}
          />
          <ResultActions onReplay={start} onMenu={() => dispatch({ type: "menu" })} />
        </section>
      </GameShell>
    );
  }

  const timeWarning = timeLeft <= Math.min(10, duration * 0.2);

  return (
    <GameShell tone="blue" symbols={["+", "="]}>
      <section className={gameStyles.card} aria-label="Hedef Sayı">
        <Hud
          items={[
            { label: "Puan", value: score },
            { label: "Bulunan", value: solved },
            {
              label: "Süre",
              value: clockLabel(timeLeft),
              state: timeWarning ? "warning" : undefined,
            },
          ]}
        />
        <TimeBar timeLeft={timeLeft} maxSeconds={duration} warning={timeWarning} />

        <div className={styles.targetRow} aria-live="polite">
          <p className={styles.target}>
            <span>Hedef</span>
            <strong>{target}</strong>
          </p>
          <p className={styles.target}>
            <span>Toplam</span>
            <strong className={styles.sum}>{sum}</strong>
          </p>
        </div>
        <p
          key={message?.id}
          className={`${styles.message} ${message?.isError ? styles.error : ""}`}
          role="status"
        >
          {message?.text}
        </p>

        <div className={styles.board}>
          {cells.map((value, i) => (
            <button
              key={i}
              type="button"
              className={`${styles.cell} ${selected.includes(i) ? styles.selected : ""}`}
              onClick={() => toggleCell(i)}
              aria-pressed={selected.includes(i)}
            >
              {value}
            </button>
          ))}
        </div>

        <div className={gameStyles.gameFooter}>
          <button
            type="button"
            className={gameStyles.ghostBtn}
            onClick={() => dispatch({ type: "newTarget", target: createTarget(cells, level) })}
          >
            ⏭ Hedefi Değiştir
          </button>
          <SoundButton soundOn={soundOn} onToggle={toggleSound} className={gameStyles.ghostBtn} />
          <button
            type="button"
            className={`${gameStyles.ghostBtn} ${gameStyles.ghostDanger}`}
            onClick={() => dispatch({ type: "menu" })}
          >
            ✕ Çık
          </button>
        </div>
      </section>
    </GameShell>
  );
}
