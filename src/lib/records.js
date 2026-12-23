import { readJSON, useStoredJSON, writeJSON } from "./storage";

const GLOBAL_BEST_KEY = "lokasyon_best_score";
const NO_RECORDS = {};

export const recordsKey = (gameId) => `lokasyon_${gameId}_records`;
export const settingsKey = (gameId) => `lokasyon_${gameId}_settings`;

/** Süre seçilen oyunlarda her seviye ve süre çiftinin ayrı rekoru vardır. */
export const recordSlot = (level, duration) => (duration ? `${level}_${duration}` : level);

export const useRecords = (gameId) => useStoredJSON(recordsKey(gameId), NO_RECORDS);

export function saveRecord(gameId, slot, score) {
  const records = readJSON(recordsKey(gameId), NO_RECORDS);
  if (score <= (records[slot] || 0)) return;

  writeJSON(recordsKey(gameId), { ...records, [slot]: score });
  if (score > (Number(readJSON(GLOBAL_BEST_KEY, 0)) || 0)) writeJSON(GLOBAL_BEST_KEY, score);
}
