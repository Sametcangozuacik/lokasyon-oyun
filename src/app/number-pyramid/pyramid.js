import { randomInt, shuffle } from "@/lib/random";

/** Tuğlalar tek boyutlu tutulur: tepe 0, alt satırlar soldan sağa devam eder. */
const indexOf = (row, column) => (row * (row + 1)) / 2 + column;

/** Her üçlü: [üst, sol alt, sağ alt] ve üst = sol alt + sağ alt */
function createTriples(rows) {
  const triples = [];
  for (let row = 0; row < rows - 1; row += 1) {
    for (let column = 0; column <= row; column += 1) {
      triples.push([
        indexOf(row, column),
        indexOf(row + 1, column),
        indexOf(row + 1, column + 1),
      ]);
    }
  }
  return triples;
}

/** Üçlülerde iki tuğla bilinince üçüncüsü bulunur; tüm tuğlalar bulunabiliyor mu? */
function isSolvable(size, blanks, triples) {
  const unknown = new Set(blanks);
  let progressed = true;
  while (unknown.size > 0 && progressed) {
    progressed = false;
    for (const triple of triples) {
      const missing = triple.filter((i) => unknown.has(i));
      if (missing.length === 1) {
        unknown.delete(missing[0]);
        progressed = true;
      }
    }
  }
  return unknown.size === 0;
}

/** Tahmin gerektirmeden, adım adım çözülebilen bir piramit üretir. */
export function createPyramid({ rows, blankCount, maxBase }) {
  const size = (rows * (rows + 1)) / 2;
  const values = Array(size);
  for (let column = 0; column < rows; column += 1) {
    values[indexOf(rows - 1, column)] = randomInt(1, maxBase);
  }

  const triples = createTriples(rows);
  for (const [top, left, right] of [...triples].reverse()) {
    values[top] = values[left] + values[right];
  }

  const blanks = [];
  for (const candidate of shuffle(values.map((_, i) => i))) {
    if (blanks.length === blankCount) break;
    if (isSolvable(size, [...blanks, candidate], triples)) blanks.push(candidate);
  }

  return { rows, values, blanks: blanks.sort((a, b) => a - b) };
}

/** Piramidi satırlara böler: [[0], [1, 2], [3, 4, 5]] */
export const pyramidRows = (rows) =>
  Array.from({ length: rows }, (_, row) =>
    Array.from({ length: row + 1 }, (_, column) => indexOf(row, column))
  );
