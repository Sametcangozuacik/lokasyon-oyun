/** Büyük/küçük harf ve Türkçe karakter farkını yok sayar: "Çarpım" → "carpim" */
function normalize(text) {
  return text
    .toLocaleLowerCase("tr")
    .replaceAll("ı", "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/** Yazılan kelimelerin hepsini içeren oyunlar; başlığı eşleşenler önce gelir. */
export function searchGames(games, query) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return games;

  const inTitle = ({ title }) => words.every((word) => normalize(title).includes(word));
  const matches = games.filter((game) => {
    const text = normalize(`${game.title} ${game.desc} ${game.keywords ?? ""}`);
    return words.every((word) => text.includes(word));
  });
  return [...matches.filter(inTitle), ...matches.filter((game) => !inTitle(game))];
}
