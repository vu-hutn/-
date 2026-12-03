import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dictionaryPath = path.resolve(here, "../data/dictionary.json");

export function loadDictionary() {
  if (!fs.existsSync(dictionaryPath)) {
    throw new Error(`Не найден словарь: ${dictionaryPath}`);
  }

  const raw = JSON.parse(fs.readFileSync(dictionaryPath, "utf8"));
  const dictionary = {};

  for (const [letter, words] of Object.entries(raw)) {
    if (!Array.isArray(words)) continue;

    dictionary[letter.toLowerCase()] = [...new Set(
      words
        .filter(word => typeof word === "string")
        .map(word => word.trim().toLowerCase())
        .filter(word => /^[а-яё]+$/i.test(word))
    )];
  }

  return dictionary;
}

export function dictionaryStats(dictionary) {
  return Object.fromEntries(
    Object.entries(dictionary).map(([letter, words]) => [
      letter,
      words.length
    ])
  );
}
