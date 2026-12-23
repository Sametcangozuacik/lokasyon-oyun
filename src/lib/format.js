/** 90 → "1 dk 30 sn" */
export function durationLabel(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s} sn`;
  return s === 0 ? `${m} dk` : `${m} dk ${s} sn`;
}

/** 90 → "1:30", 45 → "45" */
export function clockLabel(sec) {
  const total = Math.ceil(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m > 0 ? `${m}:${String(s).padStart(2, "0")}` : String(s);
}
