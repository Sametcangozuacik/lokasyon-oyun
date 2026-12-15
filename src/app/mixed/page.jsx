"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./mixed.module.scss";

/* ------------------------------------------------------------------ */
/* Ayarlar                                                             */
/* ------------------------------------------------------------------ */

const BASE_POINTS = 10;
const STREAK_MILESTONE = 5;

const RECORDS_KEY = "lokasyon_karisik_records";
const SETTINGS_KEY = "lokasyon_karisik_settings";
const GLOBAL_BEST_KEY = "lokasyon_best_score";
const SOUND_KEY = "lokasyon_sound_enabled";

const DURATION_PRESETS = [30, 60, 90, 120];
const MIN_DURATION = 10;
const MAX_DURATION = 600;
const DURATION_STEP = 5;

const OPERATIONS = [
  { key: "add", symbol: "+", tone: "green" },
  { key: "sub", symbol: "−", tone: "blue" },
  { key: "mul", symbol: "×", tone: "orange" },
  { key: "div", symbol: "÷", tone: "purple" },
];

const LEVELS = {
  kolay: {
    label: "Kolay",
    range: "Temel Sayılar",
    addSub: { min: 1, max: 15 },
    mulDiv: { minA: 2, maxA: 10, minB: 2, maxB: 10 },
  },
  orta: {
    label: "Orta",
    range: "İki Basamaklı",
    addSub: { min: 12, max: 99 },
    mulDiv: { minA: 3, maxA: 12, minB: 6, maxB: 20 },
  },
  zor: {
    label: "Zor",
    range: "İleri Seviye",
    addSub: { min: 50, max: 499 },
    mulDiv: { minA: 6, maxA: 25, minB: 11, maxB: 25 },
  },
};

const INITIAL_STATS = {
  score: 0,
  correct: 0,
  wrong: 0,
  skipped: 0,
  streak: 0,
  bestStreak: 0,
};

const CONFETTI = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: ((i * 13) % 20) / 20,
  duration: 1.8 + ((i * 7) % 10) / 10,
  hue: (i * 47) % 360,
  rotate: (i * 53) % 360,
}));

/* ------------------------------------------------------------------ */
/* Harici Dosya Gerektirmeyen Ses Motoru (Web Audio API)               */
/* ------------------------------------------------------------------ */

function createSoundPlayer() {
  let ctx = null;

  const getCtx = () => {
    if (typeof window === "undefined") return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  };

  const playTone = (freq, type, duration, delay = 0, gainVal = 0.08) => {
    const audio = getCtx();
    if (!audio) return;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audio.currentTime + delay);
    gain.gain.setValueAtTime(gainVal, audio.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(audio.currentTime + delay);
    osc.stop(audio.currentTime + delay + duration);
  };

  return {
    correct: () => {
      playTone(523.25, "sine", 0.12, 0, 0.09);
      playTone(659.25, "sine", 0.16, 0.06, 0.09);
    },
    wrong: () => {
      playTone(220, "triangle", 0.18, 0, 0.1);
      playTone(175, "triangle", 0.24, 0.1, 0.1);
    },
    streak: () => {
      playTone(523.25, "sine", 0.12, 0, 0.09);
      playTone(659.25, "sine", 0.12, 0.08, 0.09);
      playTone(783.99, "sine", 0.22, 0.16, 0.11);
    },
    tick: () => {
      playTone(880, "sine", 0.05, 0, 0.04);
    },
    over: () => {
      playTone(440, "sine", 0.15, 0, 0.08);
      playTone(392, "sine", 0.15, 0.12, 0.08);
      playTone(349.23, "sine", 0.3, 0.24, 0.09);
    },
  };
}

/* ------------------------------------------------------------------ */
/* Yardımcılar                                                         */
/* ------------------------------------------------------------------ */

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function createQuestion(levelKey, prev) {
  const cfg = LEVELS[levelKey];
  let op;
  let a;
  let b;
  let answer;

  do {
    op = OPERATIONS[randomInt(0, OPERATIONS.length - 1)];

    if (op.key === "add") {
      a = randomInt(cfg.addSub.min, cfg.addSub.max);
      b = randomInt(cfg.addSub.min, cfg.addSub.max);
      answer = a + b;
    } else if (op.key === "sub") {
      const n1 = randomInt(cfg.addSub.min, cfg.addSub.max);
      const n2 = randomInt(cfg.addSub.min, cfg.addSub.max);
      a = Math.max(n1, n2);
      b = Math.min(n1, n2);
      if (a === b) {
        if (a < cfg.addSub.max) a += 1;
        else b -= 1;
      }
      answer = a - b;
    } else if (op.key === "mul") {
      a = randomInt(cfg.mulDiv.minA, cfg.mulDiv.maxA);
      b = randomInt(cfg.mulDiv.minB, cfg.mulDiv.maxB);
      if (Math.random() < 0.5) [a, b] = [b, a];
      answer = a * b;
    } else {
      const divisor = randomInt(cfg.mulDiv.minA, cfg.mulDiv.maxA);
      const quotient = randomInt(cfg.mulDiv.minB, cfg.mulDiv.maxB);
      a = divisor * quotient;
      b = divisor;
      answer = quotient;
    }
  } while (prev && prev.a === a && prev.b === b && prev.symbol === op.symbol);

  return { a, b, answer, symbol: op.symbol, tone: op.tone };
}

const getMultiplier = (streak) => {
  if (streak >= 10) return 2;
  if (streak >= 5) return 1.5;
  return 1;
};

const readJSON = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const writeJSON = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // sessizce geç
  }
};

const recordKey = (level, duration) => `${level}_${duration}`;

const clampDuration = (n) =>
  Math.min(MAX_DURATION, Math.max(MIN_DURATION, Math.round(n / DURATION_STEP) * DURATION_STEP));

const durationLabel = (sec) => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s} sn`;
  return s === 0 ? `${m} dk` : `${m} dk ${s} sn`;
};

const clockLabel = (sec) => {
  const total = Math.ceil(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m > 0 ? `${m}:${String(s).padStart(2, "0")}` : String(s);
};

function useCountUp(target, active, ms = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / ms);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, active, ms]);
  return active ? value : 0;
}

/* ------------------------------------------------------------------ */
/* Bileşen                                                             */
/* ------------------------------------------------------------------ */

export default function KarisikOyunu() {
  const [phase, setPhase] = useState("menu"); // menu | countdown | playing | paused | over
  const [level, setLevel] = useState("kolay");
  const [duration, setDuration] = useState(60);
  const [customOpen, setCustomOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

  const [countdown, setCountdown] = useState(3);
  const [question, setQuestion] = useState(null);
  const [questionId, setQuestionId] = useState(0);
  const [input, setInput] = useState("");
  const [stats, setStats] = useState(INITIAL_STATS);
  const [mistakes, setMistakes] = useState([]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [feedback, setFeedback] = useState(null); // correct | wrong | null
  const [locked, setLocked] = useState(false);

  const [records, setRecords] = useState({});
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [popups, setPopups] = useState([]);
  const [toast, setToast] = useState(null);

  const inputRef = useRef(null);
  const endTimeRef = useRef(0);
  const remainingRef = useRef(0);
  const lastTickSecRef = useRef(null);
  const feedbackTimer = useRef(null);
  const toastTimer = useRef(null);
  const popupId = useRef(0);
  const soundRef = useRef(null);

  if (!soundRef.current && typeof window !== "undefined") {
    soundRef.current = createSoundPlayer();
  }

  const playSfx = useCallback(
    (name) => {
      if (soundOn && soundRef.current?.[name]) {
        soundRef.current[name]();
      }
    },
    [soundOn]
  );

  const best = records[recordKey(level, duration)] || 0;
  const shownScore = useCountUp(stats.score, phase === "over");
  const isCustomDuration = !DURATION_PRESETS.includes(duration);
  const multiplier = getMultiplier(stats.streak);

  /* ---------- Kayıtlı ayarları ve rekorları yükle ---------- */
  useEffect(() => {
    setRecords(readJSON(RECORDS_KEY, {}));
    const saved = readJSON(SETTINGS_KEY, {});
    if (saved.level && LEVELS[saved.level]) setLevel(saved.level);
    if (Number.isFinite(saved.duration)) {
      const d = clampDuration(saved.duration);
      setDuration(d);
      if (!DURATION_PRESETS.includes(d)) setCustomOpen(true);
    }
    const savedSound = readJSON(SOUND_KEY, true);
    setSoundOn(Boolean(savedSound));
    setIsTouch(window.matchMedia("(hover: none) and (pointer: coarse)").matches);
  }, []);

  const toggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      writeJSON(SOUND_KEY, next);
      return next;
    });
  };

  const saveSettings = (next) => writeJSON(SETTINGS_KEY, { level, duration, ...next });

  const selectLevel = (key) => {
    setLevel(key);
    saveSettings({ level: key });
  };

  const selectDuration = (sec) => {
    const d = clampDuration(sec);
    setDuration(d);
    saveSettings({ duration: d });
  };

  /* ---------- Oyun akışı ---------- */
  const clearTimers = () => {
    clearTimeout(feedbackTimer.current);
    clearTimeout(toastTimer.current);
  };

  const startGame = useCallback(() => {
    clearTimers();
    setStats(INITIAL_STATS);
    setMistakes([]);
    setQuestion(null);
    setInput("");
    setFeedback(null);
    setLocked(false);
    setIsNewRecord(false);
    setPopups([]);
    setToast(null);
    lastTickSecRef.current = null;
    setTimeLeft(duration);
    setCountdown(3);
    setPhase("countdown");
  }, [duration]);

  // 3-2-1 geri sayım
  useEffect(() => {
    if (phase !== "countdown") return undefined;
    if (countdown > 0) {
      playSfx("tick");
      const t = setTimeout(() => setCountdown((c) => c - 1), 700);
      return () => clearTimeout(t);
    }
    playSfx("correct");
    const t = setTimeout(() => {
      setQuestion(createQuestion(level));
      setQuestionId((id) => id + 1);
      endTimeRef.current = Date.now() + duration * 1000;
      setPhase("playing");
    }, 550);
    return () => clearTimeout(t);
  }, [phase, countdown, level, duration, playSfx]);

  // Süre sayacı ve son 5 saniye tik sesi
  useEffect(() => {
    if (phase !== "playing") return undefined;
    const id = setInterval(() => {
      const remaining = Math.max(0, (endTimeRef.current - Date.now()) / 1000);
      setTimeLeft(remaining);

      const ceilSec = Math.ceil(remaining);
      if (ceilSec <= 5 && ceilSec > 0 && lastTickSecRef.current !== ceilSec) {
        lastTickSecRef.current = ceilSec;
        playSfx("tick");
      }

      if (remaining <= 0) {
        clearInterval(id);
        clearTimers();
        setLocked(false);
        playSfx("over");
        setPhase("over");
      }
    }, 100);
    return () => clearInterval(id);
  }, [phase, playSfx]);

  const pauseGame = useCallback(() => {
    if (phase !== "playing") return;
    remainingRef.current = Math.max(0, endTimeRef.current - Date.now());
    setPhase("paused");
  }, [phase]);

  const resumeGame = useCallback(() => {
    if (phase !== "paused") return;
    endTimeRef.current = Date.now() + remainingRef.current;
    setPhase("playing");
  }, [phase]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) pauseGame();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [pauseGame]);

  const nextQuestion = useCallback(() => {
    setQuestion((prev) => createQuestion(level, prev));
    setQuestionId((id) => id + 1);
    setInput("");
  }, [level]);

  // Takılınan soruyu pas geçme
  const skipQuestion = useCallback(() => {
    if (!question || locked || phase !== "playing") return;
    setStats((s) => ({ ...s, skipped: s.skipped + 1, streak: 0 }));
    setMistakes((prev) => [
      ...prev,
      {
        a: question.a,
        b: question.b,
        symbol: question.symbol,
        answer: question.answer,
        userAnswer: "Pas",
      },
    ]);
    playSfx("wrong");
    nextQuestion();
  }, [question, locked, phase, playSfx, nextQuestion]);

  // Klavye kısayolları
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        if (phase === "playing") pauseGame();
        else if (phase === "paused") resumeGame();
      } else if (e.key === "Enter") {
        if (phase === "paused") resumeGame();
        else if (phase === "over") startGame();
      } else if (e.key === "Tab" && phase === "playing") {
        e.preventDefault();
        skipQuestion();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, pauseGame, resumeGame, startGame, skipQuestion]);

  // Oyun bitince rekoru kaydet
  useEffect(() => {
    if (phase !== "over") return;
    const all = readJSON(RECORDS_KEY, {});
    const key = recordKey(level, duration);
    if (stats.score > (all[key] || 0)) {
      all[key] = stats.score;
      writeJSON(RECORDS_KEY, all);
      setIsNewRecord(true);
      try {
        const globalBest = Number(localStorage.getItem(GLOBAL_BEST_KEY)) || 0;
        if (stats.score > globalBest) localStorage.setItem(GLOBAL_BEST_KEY, String(stats.score));
      } catch {
        // sessizce geç
      }
    }
    setRecords(all);
  }, [phase, level, duration, stats.score]);

  useEffect(() => {
    if (phase === "playing" && !locked) inputRef.current?.focus();
  }, [phase, questionId, locked]);

  useEffect(() => () => clearTimers(), []);

  /* ---------- Cevap kontrolü ---------- */
  const addPopup = (text) => {
    const id = ++popupId.current;
    setPopups((list) => [...list, { id, text }]);
    setTimeout(() => setPopups((list) => list.filter((p) => p.id !== id)), 850);
  };

  const showToast = (text) => {
    clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text });
    toastTimer.current = setTimeout(() => setToast(null), 1600);
  };

  const checkAnswer = (value) => {
    if (!question || locked || phase !== "playing" || value === "") return;

    if (Number(value) === question.answer) {
      const newStreak = stats.streak + 1;
      const currentMult = getMultiplier(stats.streak);
      const earned = Math.round(BASE_POINTS * currentMult);

      setStats((s) => ({
        ...s,
        score: s.score + earned,
        correct: s.correct + 1,
        streak: newStreak,
        bestStreak: Math.max(s.bestStreak, newStreak),
      }));

      addPopup(`+${earned}`);
      if (newStreak % STREAK_MILESTONE === 0) {
        playSfx("streak");
        showToast(`🔥 ${newStreak} seri! Çarpan x${getMultiplier(newStreak)}!`);
      } else {
        playSfx("correct");
      }

      setFeedback("correct");
      nextQuestion();
      clearTimeout(feedbackTimer.current);
      feedbackTimer.current = setTimeout(() => setFeedback(null), 400);
    } else {
      playSfx("wrong");
      setStats((s) => ({ ...s, wrong: s.wrong + 1, streak: 0 }));
      setMistakes((prev) => [
        ...prev,
        {
          a: question.a,
          b: question.b,
          symbol: question.symbol,
          answer: question.answer,
          userAnswer: value,
        },
      ]);
      setFeedback("wrong");
      setLocked(true);
      clearTimeout(feedbackTimer.current);
      feedbackTimer.current = setTimeout(() => {
        setFeedback(null);
        setLocked(false);
        nextQuestion();
      }, 900);
    }
  };

  const handleChange = (e) => {
    if (locked) return;
    const value = e.target.value.replace(/\D/g, "").slice(0, 5);
    setInput(value);
    if (question && value.length >= String(question.answer).length) checkAnswer(value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    checkAnswer(input);
  };

  const pressKey = (key) => {
    if (locked) return;
    if (key === "sil") return setInput((v) => v.slice(0, -1));
    if (key === "ok") return checkAnswer(input);
    return handleChange({ target: { value: input + key } });
  };

  /* ---------- Hesaplananlar ---------- */
  const answered = stats.correct + stats.wrong;
  const accuracy = answered > 0 ? Math.round((stats.correct / answered) * 100) : 0;
  const perMinute = ((stats.correct / duration) * 60).toFixed(1).replace(".", ",");
  const timePercent = (timeLeft / duration) * 100;
  const timeWarning = timeLeft <= Math.min(10, duration * 0.2);
  const isActive = phase === "playing" || phase === "paused";

  /* ------------------------------------------------------------------ */
  /* Görünüm                                                             */
  /* ------------------------------------------------------------------ */

  return (
    <div className={styles.page}>
      <div className={styles.bgDecor} aria-hidden="true">
        {["+", "−", "×", "÷", "+", "−", "×", "÷", "+", "×"].map((sym, i) => (
          <span key={i}>{sym}</span>
        ))}
      </div>

      <div className={styles.shell}>
        {/* ================= MENÜ ================= */}
        {phase === "menu" && (
          <section
            key="menu"
            className={`${styles.card} ${styles.menuCard}`}
            aria-labelledby="karisik-title"
          >
            <div className={styles.menuHead}>
              <div className={`${styles.mixedBadge} ${styles.badgeFloat}`} aria-hidden="true">
                <span>+</span>
                <span>−</span>
                <span>×</span>
                <span>÷</span>
              </div>
              <div className={styles.menuHeadText}>
                <h1 id="karisik-title" className={styles.title}>
                  Karışık Mod
                </h1>
                <p className={styles.lead}>
                  <strong>{durationLabel(duration)}</strong> içinde dört işlemin tamamıyla yarış ·
                  Seri çarpanıyla puanını katla
                </p>
              </div>
              <button
                type="button"
                className={styles.soundToggle}
                onClick={toggleSound}
                aria-label={soundOn ? "Sesi Kapat" : "Sesi Aç"}
                title={soundOn ? "Ses Açık" : "Ses Kapalı"}
              >
                {soundOn ? "🔊" : "🔇"}
              </button>
            </div>

            {/* Zorluk */}
            <fieldset className={`${styles.group} ${styles.stagger}`} style={{ "--i": 1 }}>
              <legend className={styles.groupLegend}>Zorluk</legend>
              <div className={styles.levelGrid}>
                {Object.entries(LEVELS).map(([key, lvl], i) => (
                  <button
                    key={key}
                    type="button"
                    className={`${styles.levelBtn} ${level === key ? styles.selected : ""}`}
                    onClick={() => selectLevel(key)}
                    aria-pressed={level === key}
                  >
                    <span className={styles.levelDots} aria-hidden="true">
                      {[0, 1, 2].map((d) => (
                        <i key={d} className={d <= i ? styles.dotOn : ""} />
                      ))}
                    </span>
                    <span className={styles.levelName}>{lvl.label}</span>
                    <span className={styles.levelRange}>{lvl.range}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            {/* Süre */}
            <fieldset className={`${styles.group} ${styles.stagger}`} style={{ "--i": 2 }}>
              <legend className={styles.groupLegend}>Süre</legend>
              <div className={styles.chipRow}>
                {DURATION_PRESETS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    className={`${styles.chip} ${
                      duration === sec && !customOpen ? styles.selected : ""
                    }`}
                    onClick={() => {
                      setCustomOpen(false);
                      selectDuration(sec);
                    }}
                    aria-pressed={duration === sec && !customOpen}
                  >
                    {durationLabel(sec)}
                  </button>
                ))}
                <button
                  type="button"
                  className={`${styles.chip} ${
                    customOpen || isCustomDuration ? styles.selected : ""
                  }`}
                  onClick={() => setCustomOpen((o) => !o)}
                  aria-pressed={customOpen || isCustomDuration}
                  aria-expanded={customOpen}
                  aria-controls="custom-box"
                >
                  ⚙ Özel
                </button>
              </div>

              {customOpen && (
                <div id="custom-box" className={styles.customBox}>
                  <button
                    type="button"
                    className={styles.stepBtn}
                    onClick={() => selectDuration(duration - 15)}
                    disabled={duration <= MIN_DURATION}
                    aria-label="15 saniye azalt"
                  >
                    −
                  </button>
                  <div className={styles.sliderWrap}>
                    <label htmlFor="custom-duration" className={styles.srOnly}>
                      Oyun süresi
                    </label>
                    <input
                      id="custom-duration"
                      type="range"
                      className={styles.slider}
                      min={MIN_DURATION}
                      max={MAX_DURATION}
                      step={DURATION_STEP}
                      value={duration}
                      onChange={(e) => selectDuration(Number(e.target.value))}
                      aria-valuetext={durationLabel(duration)}
                      style={{
                        "--fill": `${
                          ((duration - MIN_DURATION) / (MAX_DURATION - MIN_DURATION)) * 100
                        }%`,
                      }}
                    />
                    <div className={styles.sliderScale} aria-hidden="true">
                      <span>{durationLabel(MIN_DURATION)}</span>
                      <output htmlFor="custom-duration" className={styles.customValue}>
                        {durationLabel(duration)}
                      </output>
                      <span>{durationLabel(MAX_DURATION)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.stepBtn}
                    onClick={() => selectDuration(duration + 15)}
                    disabled={duration >= MAX_DURATION}
                    aria-label="15 saniye artır"
                  >
                    +
                  </button>
                </div>
              )}
            </fieldset>

            <div className={`${styles.startRow} ${styles.stagger}`} style={{ "--i": 3 }}>
              <div className={styles.bestPill}>
                <span aria-hidden="true">🏆</span>
                <span>
                  Rekor: <strong>{best || "—"}</strong>
                </span>
              </div>
              <button
                type="button"
                className={`${styles.primaryBtn} ${styles.startBtn}`}
                onClick={startGame}
              >
                Oyunu Başlat <span className={styles.btnArrow} aria-hidden="true">→</span>
              </button>
            </div>

            <details className={`${styles.howTo} ${styles.stagger}`} style={{ "--i": 4 }}>
              <summary>Nasıl oynanır?</summary>
              <ul>
                <li>Her soruda +, −, × veya ÷ işlemlerinden biri rastgele gelir.</li>
                <li>
                  5 seride <strong>x1.5</strong>, 10 seride <strong>x2</strong> puan çarpanı aktif
                  olur.
                </li>
                <li>
                  Takıldığın soruyu <kbd>Tab</kbd> ile pas geçebilir, <kbd>Esc</kbd> ile oyunu
                  duraklatabilirsin.
                </li>
              </ul>
            </details>
          </section>
        )}

        {/* ================= GERİ SAYIM ================= */}
        {phase === "countdown" && (
          <section key="countdown" className={`${styles.card} ${styles.countdownCard}`}>
            <p className={styles.countdownHint}>Hazır ol!</p>
            <span key={countdown} className={styles.countdownNumber} aria-live="assertive">
              {countdown > 0 ? countdown : "Başla!"}
            </span>
            <p className={styles.countdownMeta}>
              {LEVELS[level].label} · {durationLabel(duration)}
            </p>
          </section>
        )}

        {/* ================= OYUN ================= */}
        {isActive && question && (
          <section key="game" className={styles.card} aria-label="Karışık dört işlem oyunu">
            <div className={styles.hud}>
              <div className={styles.stat}>
                <span className={styles.statLabel}>Puan</span>
                <span key={stats.score} className={`${styles.statValue} ${styles.bump}`}>
                  {stats.score}
                </span>
              </div>
              <div className={`${styles.stat} ${stats.streak >= 3 ? styles.statHot : ""}`}>
                <span className={styles.statLabel}>
                  Seri {multiplier > 1 ? `(x${multiplier})` : ""}
                </span>
                <span className={styles.statValue}>
                  {stats.streak > 0 ? `🔥 ${stats.streak}` : "0"}
                </span>
              </div>
              <div className={`${styles.stat} ${timeWarning ? styles.statWarning : ""}`}>
                <span className={styles.statLabel}>Süre</span>
                <span className={styles.statValue}>{clockLabel(timeLeft)}</span>
              </div>
            </div>

            <div
              className={`${styles.timeBar} ${timeWarning ? styles.timeBarWarning : ""}`}
              role="progressbar"
              aria-label="Kalan süre"
              aria-valuemin={0}
              aria-valuemax={duration}
              aria-valuenow={Math.ceil(timeLeft)}
            >
              <div className={styles.timeFill} style={{ width: `${timePercent}%` }} />
            </div>

            <div className={styles.stage}>
              <form
                className={`${styles.questionBox} ${
                  feedback === "correct" ? styles.flashCorrect : ""
                } ${feedback === "wrong" ? styles.shakeWrong : ""} ${
                  phase === "paused" ? styles.isPaused : ""
                } ${stats.streak >= STREAK_MILESTONE ? styles.hotBox : ""}`}
                aria-hidden={phase === "paused"}
                onSubmit={handleSubmit}
              >
                <p key={questionId} className={styles.question} aria-live="polite">
                  <span>{question.a}</span>
                  <span className={`${styles.operator} ${styles[question.tone]}`}>
                    {question.symbol}
                  </span>
                  <span>{question.b}</span>
                  <span className={styles.equals}>=</span>
                </p>

                <label htmlFor="answer" className={styles.srOnly}>
                  Cevabın
                </label>
                <input
                  id="answer"
                  ref={inputRef}
                  className={styles.answerInput}
                  type="text"
                  inputMode={isTouch ? "none" : "numeric"}
                  pattern="[0-9]*"
                  autoComplete="off"
                  value={input}
                  onChange={handleChange}
                  disabled={locked || phase === "paused"}
                  placeholder="?"
                />

                <p className={styles.feedbackText} aria-live="assertive">
                  {feedback === "wrong" && (
                    <>
                      Doğru cevap: <strong>{question.answer}</strong>
                    </>
                  )}
                  {feedback === "correct" && "Doğru! ✓"}
                </p>
              </form>

              <div className={styles.popupLayer} aria-hidden="true">
                {popups.map((p) => (
                  <span key={p.id} className={styles.popup}>
                    {p.text}
                  </span>
                ))}
              </div>

              {toast && phase === "playing" && (
                <div key={toast.id} className={styles.toast} role="status">
                  {toast.text}
                </div>
              )}
            </div>

            {/* Mobil ekran klavyesi */}
            <div className={styles.keypad} aria-label="Sayı tuşları">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "sil", "0", "ok"].map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`${styles.key} ${k === "ok" ? styles.keyOk : ""} ${
                    k === "sil" ? styles.keyDel : ""
                  }`}
                  onClick={() => pressKey(k)}
                  disabled={locked || phase === "paused"}
                  aria-label={k === "sil" ? "Sil" : k === "ok" ? "Onayla" : k}
                >
                  {k === "sil" ? "⌫" : k === "ok" ? "✓" : k}
                </button>
              ))}
            </div>

            {/* Duraklatma katmanı */}
            {phase === "paused" && (
              <div className={styles.pauseOverlay} role="dialog" aria-label="Oyun duraklatıldı">
                <span className={styles.pauseIcon} aria-hidden="true">
                  ❚❚
                </span>
                <p className={styles.pauseTitle}>Duraklatıldı</p>
                <p className={styles.pauseMeta}>Kalan süre: {durationLabel(Math.ceil(timeLeft))}</p>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={resumeGame}
                    autoFocus
                  >
                    ▶ Devam Et
                  </button>
                  <button type="button" className={styles.secondaryBtn} onClick={startGame}>
                    ↻ Yeniden Başlat
                  </button>
                </div>
              </div>
            )}

            <div className={styles.gameFooter}>
              <button
                type="button"
                className={styles.ghostBtn}
                onClick={phase === "paused" ? resumeGame : pauseGame}
              >
                {phase === "paused" ? "▶ Devam" : "❚❚ Duraklat"}
              </button>

              <button
                type="button"
                className={styles.ghostBtn}
                onClick={skipQuestion}
                disabled={locked || phase === "paused"}
                title="Soruyu Pas Geç (Tab)"
              >
                ⏭ Pas Geç
              </button>

              <button
                type="button"
                className={styles.ghostBtn}
                onClick={toggleSound}
                aria-label={soundOn ? "Sesi Kapat" : "Sesi Aç"}
              >
                {soundOn ? "🔊" : "🔇"}
              </button>

              <button
                type="button"
                className={`${styles.ghostBtn} ${styles.ghostDanger}`}
                onClick={() => {
                  clearTimers();
                  setPhase("menu");
                }}
              >
                ✕ Çık
              </button>
            </div>
          </section>
        )}

        {/* ================= SONUÇ ================= */}
        {phase === "over" && (
          <section key="over" className={styles.card} aria-labelledby="result-title">
            {isNewRecord && (
              <div className={styles.confetti} aria-hidden="true">
                {CONFETTI.map((c, i) => (
                  <span
                    key={i}
                    style={{
                      left: `${c.left}%`,
                      animationDelay: `${c.delay}s`,
                      animationDuration: `${c.duration}s`,
                      background: `hsl(${c.hue} 85% 58%)`,
                      transform: `rotate(${c.rotate}deg)`,
                    }}
                  />
                ))}
              </div>
            )}

            <div className={styles.menuHead}>
              <span
                className={`${styles.symbolBadge} ${isNewRecord ? styles.badgeTrophy : ""}`}
                aria-hidden="true"
              >
                {isNewRecord ? "🏆" : "⏱"}
              </span>
              <div className={styles.menuHeadText}>
                <h1 id="result-title" className={styles.title}>
                  {isNewRecord ? "Yeni Rekor!" : "Süre Doldu!"}
                </h1>
                <p className={styles.lead}>
                  {LEVELS[level].label} seviye · {durationLabel(duration)}
                </p>
              </div>
            </div>

            <div className={styles.finalScore}>
              <span className={styles.finalScoreValue}>{shownScore}</span>
              <span className={styles.finalScoreLabel}>puan</span>
            </div>

            <div className={styles.resultGrid}>
              {[
                { value: stats.correct, label: "Doğru" },
                { value: stats.wrong, label: "Yanlış" },
                { value: `%${accuracy}`, label: "İsabet" },
                { value: stats.bestStreak, label: "En Uzun Seri" },
              ].map((item, i) => (
                <div
                  key={item.label}
                  className={styles.resultItem}
                  style={{ animationDelay: `${0.15 + i * 0.08}s` }}
                >
                  <span className={styles.resultValue}>{item.value}</span>
                  <span className={styles.resultLabel}>{item.label}</span>
                </div>
              ))}
            </div>

            <p className={styles.bestLine} aria-live="polite">
              Dakikada <strong>{perMinute}</strong> doğru · Bu ayarlarla rekorun:{" "}
              <strong>{best}</strong>
            </p>

            {/* Yanlış veya pas geçilen soruların özeti */}
            {mistakes.length > 0 && (
              <details className={styles.howTo}>
                <summary>Hata İncelemesi ({mistakes.length} soru)</summary>
                <ul>
                  {mistakes.map((m, idx) => (
                    <li key={idx}>
                      {m.a} {m.symbol} {m.b} = <strong>{m.answer}</strong> (Senin cevabın:{" "}
                      {m.userAnswer})
                    </li>
                  ))}
                </ul>
              </details>
            )}

            <div className={styles.actions}>
              <button type="button" className={styles.primaryBtn} onClick={startGame} autoFocus>
                ↻ Tekrar Oyna
              </button>
              <button type="button" className={styles.secondaryBtn} onClick={() => setPhase("menu")}>
                ⚙ Ayarları Değiştir
              </button>
            </div>

            <Link href="/" className={styles.backLink}>
              ← Ana sayfaya dön
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}