import { useCallback, useEffect, useReducer, useRef } from "react";
import { saveRecord } from "@/lib/records";

const STREAK_MILESTONE = 5;
const COUNTDOWN_FROM = 3;
const WRONG_ANSWER_MS = 1100;
const CORRECT_FLASH_MS = 400;

const EMPTY_STATS = { score: 0, correct: 0, wrong: 0, streak: 0, bestStreak: 0 };

const INITIAL_STATE = {
  phase: "menu", // menu | countdown | playing | paused | over
  countdown: COUNTDOWN_FROM,
  question: null,
  questionId: 0,
  revealed: 0, // Adım adım gösterilen sorularda görünen adım sayısı
  input: "",
  stats: EMPTY_STATS,
  mistakes: [],
  timeLeft: 0,
  playedSeconds: 0,
  feedback: null, // correct | wrong | null
  popup: null,
  toast: null,
  previousBest: 0,
};

/** Seriye göre puan çarpanı */
export const getMultiplier = (streak) => {
  if (streak >= 10) return 2;
  if (streak >= 5) return 1.5;
  return 1;
};

const withQuestion = (state, question) => ({
  ...state,
  question,
  questionId: state.questionId + 1,
  revealed: 0,
  input: "",
});

const withMistake = (state, userAnswer, timeDelta) => ({
  ...state,
  playedSeconds: state.playedSeconds + timeDelta,
  mistakes: [
    ...state.mistakes,
    { text: state.question.text, answer: state.question.answer, userAnswer },
  ],
});

function reducer(state, action) {
  switch (action.type) {
    case "start":
      return {
        ...INITIAL_STATE,
        phase: "countdown",
        timeLeft: action.seconds,
        playedSeconds: action.seconds,
        previousBest: action.previousBest,
      };
    case "countdown":
      return { ...state, countdown: state.countdown - 1 };
    case "play":
      return withQuestion({ ...state, phase: "playing" }, action.question);
    case "time":
      return { ...state, timeLeft: action.timeLeft };
    case "reveal":
      return { ...state, revealed: state.revealed + 1 };
    case "input":
      return { ...state, input: action.value };
    case "correct": {
      const streak = state.stats.streak + 1;
      const id = state.questionId;
      return withQuestion(
        {
          ...state,
          feedback: "correct",
          playedSeconds: state.playedSeconds + action.timeDelta,
          popup: { id, text: `+${action.earned}` },
          toast: action.toast ? { id, text: action.toast } : state.toast,
          stats: {
            ...state.stats,
            score: state.stats.score + action.earned,
            correct: state.stats.correct + 1,
            streak,
            bestStreak: Math.max(state.stats.bestStreak, streak),
          },
        },
        action.question
      );
    }
    case "wrong":
      return {
        ...withMistake(state, action.value, action.timeDelta),
        feedback: "wrong",
        input: action.value,
        stats: { ...state.stats, wrong: state.stats.wrong + 1, streak: 0 },
      };
    case "skip":
      return withQuestion(
        {
          ...withMistake(state, "Pas", action.timeDelta),
          feedback: null,
          stats: { ...state.stats, streak: 0 },
        },
        action.question
      );
    case "next":
      return withQuestion({ ...state, feedback: null }, action.question);
    case "clearFeedback":
      return { ...state, feedback: null };
    case "pause":
      return { ...state, phase: "paused" };
    case "resume":
      return { ...state, phase: "playing" };
    case "over":
      return { ...state, phase: "over", timeLeft: 0, feedback: null };
    case "menu":
      return INITIAL_STATE;
    default:
      return state;
  }
}

/**
 * Süreli soru-cevap oyunlarının ortak motoru.
 *
 * @param game     Oyun tanımı (bkz. MathRace.jsx)
 * @param level    Seçili seviye. `level.clock` varsa süre cevaplara göre uzayıp kısalır:
 *                 { start, max, bonus, penalty } (saniye)
 * @param duration Sabit süreli oyunlarda saniye cinsinden süre
 * @param slot     Rekorun saklanacağı yuva
 * @param best     Bu yuvadaki mevcut rekor
 */
export function useMathRace({ game, level, duration, slot, best, playSound }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const { phase, countdown, question, questionId, revealed, stats, feedback } = state;

  const endTime = useRef(0);
  const remainingMs = useRef(0);
  const lastTick = useRef(null);
  const feedbackTimer = useRef(null);

  const clock = level.clock;
  const startSeconds = clock?.start ?? duration;
  const stepCount = question?.steps?.length ?? 0;
  const canAnswer = phase === "playing" && feedback !== "wrong" && revealed >= stepCount;

  const createQuestion = useCallback(
    (correctCount, previous) => {
      let next = game.createQuestion(level, correctCount);
      for (let i = 0; i < 20 && next.text === previous?.text; i += 1) {
        next = game.createQuestion(level, correctCount);
      }
      return next;
    },
    [game, level]
  );

  /** Kalan süreyi değiştirir ve gerçekte uygulanan farkı saniye olarak döndürür. */
  const adjustClock = (seconds) => {
    if (!seconds) return 0;
    const now = Date.now();
    const previous = endTime.current;
    const latest = now + clock.max * 1000;
    endTime.current = Math.max(now, Math.min(latest, previous + seconds * 1000));
    return (endTime.current - previous) / 1000;
  };

  const start = () => {
    clearTimeout(feedbackTimer.current);
    lastTick.current = null;
    dispatch({ type: "start", seconds: startSeconds, previousBest: best });
  };

  const exit = () => {
    clearTimeout(feedbackTimer.current);
    dispatch({ type: "menu" });
  };

  const pause = useCallback(() => {
    if (phase !== "playing") return;
    remainingMs.current = Math.max(0, endTime.current - Date.now());
    dispatch({ type: "pause" });
  }, [phase]);

  const resume = useCallback(() => {
    if (phase !== "paused") return;
    endTime.current = Date.now() + remainingMs.current;
    dispatch({ type: "resume" });
  }, [phase]);

  const skip = () => {
    if (phase !== "playing" || feedback === "wrong") return;
    clearTimeout(feedbackTimer.current);
    playSound("wrong");
    dispatch({
      type: "skip",
      timeDelta: adjustClock(-(clock?.penalty ?? 0)),
      question: createQuestion(stats.correct, question),
    });
  };

  const submit = (value) => {
    if (!canAnswer || value === "") return;
    clearTimeout(feedbackTimer.current);

    if (Number(value) !== question.answer) {
      playSound("wrong");
      dispatch({ type: "wrong", value, timeDelta: adjustClock(-(clock?.penalty ?? 0)) });
      feedbackTimer.current = setTimeout(
        () => dispatch({ type: "next", question: createQuestion(stats.correct, question) }),
        WRONG_ANSWER_MS
      );
      return;
    }

    const streak = stats.streak + 1;
    const isMilestone = streak % STREAK_MILESTONE === 0;
    playSound(isMilestone ? "streak" : "correct");
    dispatch({
      type: "correct",
      earned: Math.round(game.points * getMultiplier(stats.streak)),
      timeDelta: adjustClock(clock?.bonus ?? 0),
      toast: isMilestone ? `🔥 ${streak} seri! Çarpan x${getMultiplier(streak)}!` : null,
      question: createQuestion(stats.correct + 1, question),
    });
    feedbackTimer.current = setTimeout(
      () => dispatch({ type: "clearFeedback" }),
      CORRECT_FLASH_MS
    );
  };

  /** Cevap yeterli basamağa ulaşınca Enter beklenmeden kontrol edilir. */
  const changeInput = (rawValue) => {
    if (!canAnswer) return;
    const value = rawValue.replace(/\D/g, "").slice(0, 5);
    dispatch({ type: "input", value });
    if (value.length >= String(question.answer).length) submit(value);
  };

  // 3-2-1 geri sayım
  useEffect(() => {
    if (phase !== "countdown") return undefined;
    playSound(countdown > 0 ? "tick" : "correct");
    const timer = setTimeout(
      () => {
        if (countdown > 0) {
          dispatch({ type: "countdown" });
          return;
        }
        endTime.current = Date.now() + startSeconds * 1000;
        dispatch({ type: "play", question: createQuestion(0) });
      },
      countdown > 0 ? 700 : 550
    );
    return () => clearTimeout(timer);
  }, [phase, countdown, startSeconds, createQuestion, playSound]);

  // Süre sayacı; son 5 saniyede her saniye tik sesi
  useEffect(() => {
    if (phase !== "playing") return undefined;
    const timer = setInterval(() => {
      const timeLeft = Math.max(0, (endTime.current - Date.now()) / 1000);
      if (timeLeft === 0) {
        clearInterval(timer);
        clearTimeout(feedbackTimer.current);
        playSound("over");
        dispatch({ type: "over" });
        return;
      }
      const second = Math.ceil(timeLeft);
      if (second <= 5 && lastTick.current !== second) playSound("tick");
      lastTick.current = second;
      dispatch({ type: "time", timeLeft });
    }, 100);
    return () => clearInterval(timer);
  }, [phase, playSound]);

  // Adım adım gösterilen sorular
  useEffect(() => {
    if (phase !== "playing" || revealed >= stepCount) return undefined;
    const timer = setTimeout(() => dispatch({ type: "reveal" }), level.stepMs);
    return () => clearTimeout(timer);
  }, [phase, questionId, revealed, stepCount, level.stepMs]);

  // Sekme gizlenince duraklat, Esc ile duraklat / devam et
  useEffect(() => {
    const onVisibilityChange = () => document.hidden && pause();
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      if (phase === "paused") resume();
      else pause();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [phase, pause, resume]);

  useEffect(() => {
    if (phase === "over") saveRecord(game.id, slot, stats.score);
  }, [phase, game.id, slot, stats.score]);

  useEffect(() => () => clearTimeout(feedbackTimer.current), []);

  return {
    ...state,
    canAnswer,
    maxSeconds: clock?.max ?? duration,
    isHot: stats.streak >= STREAK_MILESTONE,
    isNewRecord: phase === "over" && stats.score > state.previousBest,
    start,
    exit,
    pause,
    resume,
    skip,
    submit,
    changeInput,
  };
}
