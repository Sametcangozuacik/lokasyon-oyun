export const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

export const pick = (list) => list[randomInt(0, list.length - 1)];

export function shuffle(list) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randomInt(0, i);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
