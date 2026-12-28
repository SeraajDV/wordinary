export type Definition = {
  definition: string;
  example?: string;
  synonyms?: string[];
  antonyms?: string[];
};

export type Meaning = {
  partOfSpeech: string;
  definitions: Definition[];
  synonyms?: string[];
  antonyms?: string[];
};

export type DictionaryEntry = {
  word: string;
  phonetic?: string;
  phonetics?: { text?: string; audio?: string; sourceUrl?: string; license?: { name: string; url: string } }[];
  origin?: string;
  meanings: Meaning[];
  sourceUrls?: string[];
  license?: { name: string; url: string };
};

export const discoveryWords = [
  "serendipity", "ephemeral", "labyrinth", "resilience", "eloquent", "luminous",
  "wanderlust", "petrichor", "curiosity", "mellifluous", "solitude", "ineffable",
  "euphoria", "whimsical", "nostalgia", "vivid", "tranquil", "dazzle", "nuance",
  "ambivalent", "harmony", "epiphany", "perspicacious", "cacophony", "synergy",
  "tenacious", "ethereal", "paradox", "radiant", "courage", "serene", "wonder",
  "flourish", "elusive", "savor", "audacious", "kindness", "reverie",
];

export function normalizeWord(word: string) {
  return word.trim().normalize("NFKC").toLowerCase().replace(/\s+/g, " ");
}

export function wordPath(word: string) {
  return `/words/${encodeURIComponent(normalizeWord(word))}`;
}

export function nextRandomWord(current?: string) {
  const options = [...new Set(discoveryWords)].filter((word) => word !== normalizeWord(current ?? ""));
  return options[Math.floor(Math.random() * options.length)] ?? "serendipity";
}

export function shuffleReelWords(words: readonly string[], previous?: readonly string[], random = Math.random) {
  const shuffled = [...new Set(words)];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const target = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  if (shuffled.length > 1 && shuffled[0] === previous?.[0]) {
    const target = 1 + Math.floor(random() * (shuffled.length - 1));
    [shuffled[0], shuffled[target]] = [shuffled[target], shuffled[0]];
  }
  return shuffled;
}

export function dictionaryUrl(word: string) {
  return `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(normalizeWord(word))}`;
}

export function audioUrl(url?: string) {
  return url?.startsWith("//") ? `https:${url}` : url;
}

export function isDictionaryEntry(value: unknown): value is DictionaryEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Partial<DictionaryEntry>;
  return typeof entry.word === "string" && Array.isArray(entry.meanings) &&
    entry.meanings.every((meaning) => typeof meaning.partOfSpeech === "string" &&
      Array.isArray(meaning.definitions) && meaning.definitions.every((definition) => typeof definition.definition === "string"));
}

export async function lookupWord(word: string): Promise<DictionaryEntry[]> {
  const response = await fetch(dictionaryUrl(word), { next: { revalidate: 3600 }, headers: { Accept: "application/json", "User-Agent": "Wordinary/1.0" } });
  return readDictionaryResponse(response);
}

export async function readDictionaryResponse(response: Response): Promise<DictionaryEntry[]> {
  if (response.status === 404) return [];
  if (!response.ok) {
    console.error("Dictionary API lookup failed", response.status);
    throw new Error("The dictionary is unavailable right now. Please try again.");
  }
  const data: unknown = await response.json();
  if (!Array.isArray(data) || !data.every(isDictionaryEntry)) throw new Error("The dictionary returned an unexpected response.");
  return data;
}

export function safeNext(next?: string | null) {
  return next?.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : "/";
}
