import { convexTest } from "convex-test";
import { defineSchema, queryGeneric } from "convex/server";
import { v } from "convex/values";
import { describe, expect, it, vi } from "vitest";
import { api } from "../convex/_generated/api";
import schema from "../convex/schema";
import { audioUrl, isDictionaryEntry, nextRandomWord, normalizeWord, readDictionaryResponse, safeNext, shuffleReelWords, wordPath } from "../lib/dictionary";

vi.mock("@convex-dev/auth/server", () => ({
  getAuthUserId: async (ctx: { auth: { getUserIdentity: () => Promise<{ subject: string } | null> } }) => (await ctx.auth.getUserIdentity())?.subject ?? null,
}));

const modules = import.meta.glob("../convex/**/*.ts");

function backend() {
  const t = convexTest(schema, modules);
  t.registerComponent("authUsername", defineSchema({}), { "./_generated/stub.ts": async () => ({}), "./public.ts": async () => ({
    getUsername: queryGeneric({ args: { userId: v.string() }, returns: v.null(), handler: async () => null }),
  }) });
  return t;
}

describe("dictionary helpers", () => {
  it("normalizes words and safely builds links", () => {
    expect(normalizeWord("  HELLO   world ")).toBe("hello world");
    expect(wordPath("HELLO world")).toBe("/words/hello%20world");
    expect(safeNext("//evil.com")).toBe("/");
    expect(safeNext("/words/hello")).toBe("/words/hello");
    expect(audioUrl("//example.com/audio.mp3")).toBe("https://example.com/audio.mp3");
    expect(nextRandomWord("serendipity")).not.toBe("serendipity");
  });
  it("accepts optional dictionary data and rejects invalid entries", () => {
    expect(isDictionaryEntry({ word: "hello", meanings: [{ partOfSpeech: "noun", definitions: [{ definition: "A greeting." }] }] })).toBe(true);
    expect(isDictionaryEntry({ word: "hello", meanings: [{ partOfSpeech: "noun", definitions: [{}] }] })).toBe(false);
  });
  it("handles dictionary results and missing words consistently", async () => {
    const entry = { word: "hello", meanings: [] };
    expect(await readDictionaryResponse(new Response(JSON.stringify([entry]), { status: 200 }))).toEqual([entry]);
    expect(await readDictionaryResponse(new Response(null, { status: 404 }))).toEqual([]);
  });
  it("shuffles reels without losing words or repeating the previous first word", () => {
    const words = ["hello", "world", "curious", "hello"];
    const shuffled = shuffleReelWords(words, undefined, () => 0);
    expect(shuffled).toEqual(["world", "curious", "hello"]);
    expect(shuffleReelWords(words, shuffled, () => 0)[0]).not.toBe(shuffled[0]);
    expect(new Set(shuffleReelWords(words, shuffled))).toEqual(new Set(["hello", "world", "curious"]));
    expect(words).toEqual(["hello", "world", "curious", "hello"]);
    expect(shuffleReelWords([])).toEqual([]);
    expect(shuffleReelWords(["hello"], ["hello"])).toEqual(["hello"]);
  });
});

describe("Wordinary backend", () => {
  it("allows public search and state but blocks private mutations", async () => {
    const t = backend();
    expect(await t.query(api.words.state, { word: "hello" })).toEqual({ likes: 0, liked: false, favorite: false, note: "" });
    await expect(t.mutation(api.words.toggleLike, { word: "hello" })).rejects.toThrow("Sign in");
    await expect(t.mutation(api.words.toggleFavorite, { word: "hello" })).rejects.toThrow("Sign in");
    await t.mutation(api.words.recordSearch, { word: "hello", key: "session-123" });
    await t.mutation(api.words.recordSearch, { word: "hello", key: "session-123" });
    expect(await t.query(api.words.trends, { metric: "searches", period: "all" })).toEqual([{ word: "hello", count: 1 }]);
    expect(await t.query(api.words.trends, { metric: "searches", period: "week" })).toEqual([{ word: "hello", count: 1 }]);
  });
  it("toggles likes and favorites and keeps notes private", async () => {
    const t = backend();
    const one = await t.run(async (ctx) => ctx.db.insert("users", {}));
    const two = await t.run(async (ctx) => ctx.db.insert("users", {}));
    const first = t.withIdentity({ subject: one });
    const second = t.withIdentity({ subject: two });
    await first.mutation(api.words.toggleLike, { word: "Hello" });
    await second.mutation(api.words.toggleLike, { word: "hello" });
    expect((await t.query(api.words.state, { word: "hello" })).likes).toBe(2);
    await first.mutation(api.words.toggleLike, { word: "hello" });
    expect((await t.query(api.words.state, { word: "hello" })).likes).toBe(1);
    await first.mutation(api.words.toggleFavorite, { word: "hello" });
    await first.mutation(api.words.saveNote, { word: "hello", note: "My personal meaning" });
    expect(await first.query(api.words.favorites, {})).toEqual([{ word: "hello", note: "My personal meaning" }]);
    expect(await second.query(api.words.favorites, {})).toEqual([]);
    expect((await second.query(api.words.state, { word: "hello" })).note).toBe("");
    await first.mutation(api.words.toggleFavorite, { word: "hello" });
    expect(await first.query(api.words.favorites, {})).toEqual([]);
  });
  it("groups duplicate spellings and allows one upvote per user", async () => {
    const t = backend();
    const user = await t.run(async (ctx) => ctx.db.insert("users", {}));
    const signed = t.withIdentity({ subject: user });
    await signed.mutation(api.words.addDefinition, { word: "newword", definition: "First meaning" });
    await signed.mutation(api.words.addDefinition, { word: "NEWWORD", definition: "Second meaning" });
    expect((await t.query(api.words.community, { word: "newword" })).map((row) => row.definition)).toEqual(["Second meaning", "First meaning"]);
    await signed.mutation(api.words.addSentence, { word: "newword", text: "I invented a newword." });
    const [sentence] = await t.query(api.words.sentences, { word: "newword" });
    await signed.mutation(api.words.voteSentence, { id: sentence.id });
    await signed.mutation(api.words.voteSentence, { id: sentence.id });
    expect((await t.query(api.words.sentences, { word: "newword" }))[0].votes).toBe(0);
  });
  it("excludes old search activity from the rolling week", async () => {
    const t = backend();
    await t.run(async (ctx) => {
      const old = new Date(); old.setUTCDate(old.getUTCDate() - 8);
      await ctx.db.insert("searchDays", { word: "older", day: old.toISOString().slice(0, 10), count: 9 });
      await ctx.db.insert("words", { word: "older", likeCount: 0, searchCount: 9 });
    });
    expect(await t.query(api.words.trends, { metric: "searches", period: "week" })).toEqual([]);
    expect(await t.query(api.words.trends, { metric: "searches", period: "all" })).toEqual([{ word: "older", count: 9 }]);
  });
});
