"use client";

import { useEffect, useReducer, useRef } from "react";
import {
  Confetti,
  GameHead,
  GameShell,
  HowTo,
  Hud,
  Keypad,
  LevelPicker,
  ResultActions,
  ResultGrid,
  ResultScore,
  SoundButton,
  StartRow,
} from "@/components/game/GameParts";
import gameStyles from "@/components/game/game.module.scss";
import { saveRecord, settingsKey, useRecords } from "@/lib/records";
import { useSound } from "@/lib/sound";
import { useStoredJSON, writeJSON } from "@/lib/storage";
import { useTouchDevice } from "@/lib/useTouchDevice";
import { createPyramid, pyramidRows } from "./pyramid";
import styles from "./number-pyramid.module.scss";

const GAME_ID = "piramit";
const NO_SETTINGS = {};
const ROUNDS = 3;
const NEXT_ROUND_MS = 1100;

const LEVELS = [
  { key: "kolay", label: "Kolay", range: "3 katlı", rows: 3, blankCount: 3, maxBase: 9, points: 10 },
  { key: "orta", label: "Orta", range: "4 katlı", rows: 4, blankCount: 6, maxBase: 9, points: 15 },
  { key: "zor", label: "Zor", range: "5 katlı", rows: 5, blankCount: 9, maxBase: 12, points: 20 },
];

const HOW_TO = [
  "Her tuğla, hemen altındaki iki tuğlanın toplamıdır.",
  "Üstteki biliniyorsa, alttaki eksik tuğlayı çıkarma yaparak bul.",
  "Bir tuğlayı ilk denemede bilirsen tam puan, sonra bilirsen yarım puan alırsın.",
  `Bir oyun ${ROUNDS} piramitten oluşur, süre sınırı yoktur.`,
];

const INITIAL_STATE = {
  phase: "menu", // menu | playing | over
  round: 0,
  pyramid: null,
  solved: [], // Doğru doldurulan tuğlalar
  failed: [], // Bu piramitte en az bir kez yanlış yapılan tuğlalar
  active: null,
  input: "",
  error: null, // { index, value }
  score: 0,
  firstTry: 0,
  mistakes: 0,
  previousBest: 0,
};

const withPyramid = (state, pyramid) => ({
  ...state,
  round: state.round + 1,
  pyramid,
  solved: [],
  failed: [],
  active: pyramid.blanks.at(-1),
  input: "",
  error: null,
});

function reducer(state, action) {
  switch (action.type) {
    case "start":
      return withPyramid(
        { ...INITIAL_STATE, phase: "playing", previousBest: action.previousBest },
        action.pyramid
      );
    case "nextRound":
      return withPyramid(state, action.pyramid);
    case "focus":
      return action.index === state.active
        ? state
        : { ...state, active: action.index, input: "", error: null };
    case "input":
      return { ...state, input: action.value, error: null };
    case "correct": {
      const solved = [...state.solved, state.active];
      const isFirstTry = !state.failed.includes(state.active);
      return {
        ...state,
        solved,
        input: "",
        error: null,
        active: state.pyramid.blanks.findLast((i) => !solved.includes(i)) ?? null,
        score: state.score + (isFirstTry ? action.points : Math.floor(action.points / 2)),
        firstTry: state.firstTry + (isFirstTry ? 1 : 0),
      };
    }
    case "wrong":
      return {
        ...state,
        input: "",
        error: { index: state.active, value: action.value },
        failed: [...state.failed, state.active],
        mistakes: state.mistakes + 1,
      };
    case "over":
      return { ...state, phase: "over" };
    case "menu":
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default function NumberPyramidGame() {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const { phase, round, pyramid, solved, active, input, error, score } = state;
  const { soundOn, toggleSound, playSound } = useSound();
  const isTouch = useTouchDevice();
  const activeRef = useRef(null);

  const settings = useStoredJSON(settingsKey(GAME_ID), NO_SETTINGS);
  const level = LEVELS.find(({ key }) => key === settings.level) ?? LEVELS[0];
  const best = useRecords(GAME_ID)[level.key] || 0;
  const isRoundDone = pyramid !== null && solved.length === pyramid.blanks.length;
  const isNewRecord = phase === "over" && score > state.previousBest;

  useEffect(() => {
    activeRef.current?.focus();
  }, [active, round]);

  // Biten piramidi kısa süre göster, sonra devam et
  useEffect(() => {
    if (phase !== "playing" || !isRoundDone) return undefined;
    const timer = setTimeout(
      () =>
        dispatch(
          round === ROUNDS
            ? { type: "over" }
            : { type: "nextRound", pyramid: createPyramid(level) }
        ),
      NEXT_ROUND_MS
    );
    return () => clearTimeout(timer);
  }, [phase, isRoundDone, round, level]);

  useEffect(() => {
    if (phase === "over") saveRecord(GAME_ID, level.key, score);
  }, [phase, level.key, score]);

  const start = () =>
    dispatch({ type: "start", pyramid: createPyramid(level), previousBest: best });

  const submit = (value) => {
    if (value === "" || active === null) return;
    if (Number(value) === pyramid.values[active]) {
      playSound(solved.length + 1 === pyramid.blanks.length ? "streak" : "correct");
      dispatch({ type: "correct", points: level.points });
    } else {
      playSound("wrong");
      dispatch({ type: "wrong", value });
    }
  };

  /** Yeterli basamak yazılınca Enter beklenmeden kontrol edilir. */
  const changeInput = (rawValue) => {
    if (active === null) return;
    const value = rawValue.replace(/\D/g, "").slice(0, 3);
    dispatch({ type: "input", value });
    if (value.length >= String(pyramid.values[active]).length) submit(value);
  };

  if (phase === "menu") {
    return (
      <GameShell tone="orange" symbols={["+", "−"]}>
        <section className={gameStyles.card} aria-labelledby="game-title">
          <GameHead
            titleId="game-title"
            icon="▲"
            title="Sayı Piramidi"
            float
            action={<SoundButton soundOn={soundOn} onToggle={toggleSound} />}
          >
            Her tuğla altındaki iki tuğlanın toplamı. Eksikleri tamamla
          </GameHead>
          <LevelPicker
            levels={LEVELS}
            selected={level.key}
            onSelect={(key) => writeJSON(settingsKey(GAME_ID), { level: key })}
          />
          <StartRow best={best} onStart={start} />
          <HowTo items={HOW_TO} />
        </section>
      </GameShell>
    );
  }

  if (phase === "over") {
    return (
      <GameShell tone="orange" symbols={["+", "−"]}>
        <section className={gameStyles.card} aria-labelledby="result-title">
          {isNewRecord && <Confetti />}
          <GameHead
            titleId="result-title"
            icon="🏆"
            title={isNewRecord ? "Yeni Rekor!" : "Piramitler Tamam!"}
            trophy
          >
            {level.label} · {level.range}
          </GameHead>
          <ResultScore score={score} />
          <ResultGrid
            items={[
              { label: "Tuğla", value: ROUNDS * level.blankCount },
              { label: "İlk Denemede", value: state.firstTry },
              { label: "Yanlış", value: state.mistakes },
              { label: "Rekor", value: Math.max(best, score) },
            ]}
          />
          <ResultActions onReplay={start} onMenu={() => dispatch({ type: "menu" })} />
        </section>
      </GameShell>
    );
  }

  const renderBrick = (index) => {
    const isBlank = pyramid.blanks.includes(index);
    if (!isBlank || solved.includes(index)) {
      return (
        <span key={index} className={`${styles.brick} ${isBlank ? styles.solved : ""}`}>
          {pyramid.values[index]}
        </span>
      );
    }
    const isActive = index === active;
    return (
      <input
        key={index}
        ref={isActive ? activeRef : null}
        className={`${styles.brick} ${styles.blank} ${isActive ? styles.active : ""} ${
          error?.index === index ? styles.wrong : ""
        }`}
        type="text"
        inputMode={isTouch ? "none" : "numeric"}
        autoComplete="off"
        aria-label="Eksik tuğla"
        placeholder="?"
        value={isActive ? input : ""}
        onFocus={() => dispatch({ type: "focus", index })}
        onChange={(event) => changeInput(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && submit(input)}
      />
    );
  };

  return (
    <GameShell tone="orange" symbols={["+", "−"]}>
      <section className={gameStyles.card} aria-label="Sayı Piramidi">
        <Hud
          items={[
            { label: "Puan", value: score },
            { label: "Piramit", value: `${round} / ${ROUNDS}` },
          ]}
        />
        <div className={styles.pyramid}>
          {pyramidRows(pyramid.rows).map((row) => (
            <div key={row[0]} className={styles.row}>
              {row.map(renderBrick)}
            </div>
          ))}
        </div>
        <p className={`${styles.message} ${error ? styles.error : ""}`} aria-live="polite">
          {error && `${error.value} olmadı, tekrar dene`}
          {isRoundDone && "Piramit tamam! ✓"}
        </p>
        <Keypad value={input} onChange={changeInput} onEnter={submit} disabled={isRoundDone} />
        <div className={gameStyles.gameFooter}>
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
