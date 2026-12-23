import { useSyncExternalStore } from "react";

/**
 * localStorage üzerinde JSON saklama.
 * Depolama kapalı veya doluysa değerler sayfa açık kaldığı sürece bellekte tutulur.
 */
const memory = new Map(); // key → localStorage'a yazılamayan ham değer
const parsed = new Map(); // key → { raw, value } (aynı ham değer için aynı referans döner)
const listeners = new Set();

function readRaw(key) {
  if (memory.has(key)) return memory.get(key);
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function readJSON(key, fallback) {
  const raw = readRaw(key);
  if (raw === null) return fallback;

  const cached = parsed.get(key);
  if (cached?.raw === raw) return cached.value ?? fallback;

  let value = null;
  try {
    value = JSON.parse(raw);
  } catch {
    // Bozuk kayıt: varsayılan değer kullanılır
  }
  parsed.set(key, { raw, value });
  return value ?? fallback;
}

export function writeJSON(key, value) {
  const raw = JSON.stringify(value);
  try {
    localStorage.setItem(key, raw);
    memory.delete(key);
  } catch {
    memory.set(key, raw);
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify) {
  listeners.add(notify);
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}

/** Kayıtlı değeri okur, değişince bileşeni günceller. `fallback` sabit bir referans olmalı. */
export function useStoredJSON(key, fallback) {
  return useSyncExternalStore(
    subscribe,
    () => readJSON(key, fallback),
    () => fallback
  );
}
