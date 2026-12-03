const levels = { easy: 100, medium: 1000, hard: 5000, ultra: 10000 };
export function createGame(dict, level="easy") {
  return { level, currentLetter: null, used: [], score: 0, startedAt: Date.now(), finished: false };
}
export function normalizeWord(word) { return String(word || "").toLowerCase().trim().replaceAll("ё","е"); }
export function playWord(game, word, dict) {
  const clean = normalizeWord(word);
  if (!/^[а-яё]+$/i.test(clean)) throw new Error("Введите одно русское слово без пробелов.");
  const list = dict[clean[0]] || [];
  const canonical = list.find(w => normalizeWord(w) === clean);
  if (!canonical) throw new Error("Этого слова нет в словаре.");
  if (game.used.some(w => normalizeWord(w) === clean)) throw new Error("Это слово уже использовалось.");
  if (game.currentLetter && clean[0] !== game.currentLetter) throw new Error(`Нужно слово на букву «${game.currentLetter.toUpperCase()}».`);
  game.used.push(canonical); game.score++;
  const last = clean.at(-1);
  game.currentLetter = ["ь","ъ","ы"].includes(last) ? clean.at(-2) : last;
  return game;
}
export function botMove(game, dict) {
  const options = (dict[game.currentLetter] || []).filter(w => !game.used.some(x => normalizeWord(x) === normalizeWord(w)));
  const limit = levels[game.level] || 100;
  const pool = options.slice(0, limit);
  if (!pool.length) { game.finished = true; return null; }
  const word = pool[Math.floor(Math.random()*pool.length)];
  game.used.push(word); game.score++;
  const last = word.at(-1);
  game.currentLetter = ["ь","ъ","ы"].includes(last) ? word.at(-2) : last;
  return word;
}
