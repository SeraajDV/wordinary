import { getAuthUserId } from "@convex-dev/auth/server";
import { components } from "./_generated/api";
import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";

const wordValidator = v.string();
const periodValidator = v.union(v.literal("all"), v.literal("week"));

function key(word: string) {
  return word.trim().normalize("NFKC").toLowerCase().replace(/\s+/g, " ");
}

function validWord(word: string) {
  const value = key(word);
  if (!value || value.length > 80) throw new Error("Enter a word between 1 and 80 characters.");
  return value;
}

async function user(ctx: MutationCtx | QueryCtx) {
  const id = await getAuthUserId(ctx);
  if (!id) throw new Error("Sign in to continue.");
  return id;
}

async function findWord(ctx: MutationCtx | QueryCtx, word: string) {
  return ctx.db.query("words").withIndex("by_word", (q) => q.eq("word", word)).unique();
}

async function ensureWord(ctx: MutationCtx, word: string) {
  const existing = await findWord(ctx, word);
  if (existing) return existing;
  const id = await ctx.db.insert("words", { word, likeCount: 0, searchCount: 0 });
  return (await ctx.db.get("words", id))!;
}

function today() { return new Date().toISOString().slice(0, 10); }

async function bumpDay(ctx: MutationCtx, table: "searchDays" | "likeDays", word: string, amount: number, day = today()) {
  const current = await ctx.db.query(table).withIndex("by_word_day", (q) => q.eq("word", word).eq("day", day)).unique();
  if (current) await ctx.db.patch(table, current._id, { count: Math.max(0, current.count + amount) });
  else if (amount > 0) await ctx.db.insert(table, { word, day, count: amount });
}

async function author(ctx: MutationCtx, userId: Id<"users">) {
  return (await ctx.runQuery(components.authUsername.public.getUsername, { userId })) ?? "Wordinary member";
}

export const state = query({
  args: { word: wordValidator },
  returns: v.object({ likes: v.number(), liked: v.boolean(), favorite: v.boolean(), note: v.string() }),
  handler: async (ctx, args) => {
    const word = key(args.word);
    const record = await findWord(ctx, word);
    const userId = await getAuthUserId(ctx);
    const like = userId ? await ctx.db.query("likes").withIndex("by_user_word", (q) => q.eq("userId", userId).eq("word", word)).unique() : null;
    const favorite = userId ? await ctx.db.query("favorites").withIndex("by_user_word", (q) => q.eq("userId", userId).eq("word", word)).unique() : null;
    return { likes: record?.likeCount ?? 0, liked: !!like, favorite: !!favorite, note: favorite?.note ?? "" };
  },
});

export const toggleLike = mutation({
  args: { word: wordValidator },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await user(ctx);
    const word = validWord(args.word);
    const record = await ensureWord(ctx, word);
    const existing = await ctx.db.query("likes").withIndex("by_user_word", (q) => q.eq("userId", userId).eq("word", word)).unique();
    if (existing) {
      await ctx.db.delete("likes", existing._id);
      await ctx.db.patch("words", record._id, { likeCount: Math.max(0, record.likeCount - 1) });
      await bumpDay(ctx, "likeDays", word, -1, existing.day);
    } else {
      await ctx.db.insert("likes", { userId, word, day: today() });
      await ctx.db.patch("words", record._id, { likeCount: record.likeCount + 1 });
      await bumpDay(ctx, "likeDays", word, 1);
    }
    return null;
  },
});

export const toggleFavorite = mutation({
  args: { word: wordValidator },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await user(ctx);
    const word = validWord(args.word);
    const existing = await ctx.db.query("favorites").withIndex("by_user_word", (q) => q.eq("userId", userId).eq("word", word)).unique();
    if (existing) await ctx.db.delete("favorites", existing._id);
    else await ctx.db.insert("favorites", { userId, word, note: "" });
    return null;
  },
});

export const saveNote = mutation({
  args: { word: wordValidator, note: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await user(ctx);
    const word = validWord(args.word);
    if (args.note.length > 2000) throw new Error("Notes can be at most 2,000 characters.");
    const favorite = await ctx.db.query("favorites").withIndex("by_user_word", (q) => q.eq("userId", userId).eq("word", word)).unique();
    if (!favorite) throw new Error("Favorite this word before adding a note.");
    await ctx.db.patch("favorites", favorite._id, { note: args.note });
    return null;
  },
});

export const favorites = query({
  args: {},
  returns: v.array(v.object({ word: v.string(), note: v.string() })),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const rows = await ctx.db.query("favorites").withIndex("by_user_word", (q) => q.eq("userId", userId)).take(200);
    return rows.map(({ word, note }) => ({ word, note }));
  },
});

export const recordSearch = mutation({
  args: { word: wordValidator, key: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const word = validWord(args.word);
    if (!/^[a-zA-Z0-9-]{8,80}$/.test(args.key)) throw new Error("Invalid search session.");
    const existing = await ctx.db.query("searchEvents").withIndex("by_key_word", (q) => q.eq("key", args.key).eq("word", word)).unique();
    if (existing && Date.now() - existing.time < 60_000) return null;
    if (existing) await ctx.db.patch("searchEvents", existing._id, { time: Date.now() });
    else await ctx.db.insert("searchEvents", { word, key: args.key, time: Date.now() });
    const record = await ensureWord(ctx, word);
    await ctx.db.patch("words", record._id, { searchCount: record.searchCount + 1 });
    await bumpDay(ctx, "searchDays", word, 1);
    return null;
  },
});

export const trends = query({
  args: { period: periodValidator, metric: v.union(v.literal("likes"), v.literal("searches")) },
  returns: v.array(v.object({ word: v.string(), count: v.number() })),
  handler: async (ctx, args) => {
    if (args.period === "all") {
      const field = args.metric === "likes" ? "likeCount" : "searchCount";
      const rows = await ctx.db.query("words").withIndex(args.metric === "likes" ? "by_likes" : "by_searches").order("desc").take(25);
      return rows.filter((row) => row[field] > 0).map((row) => ({ word: row.word, count: row[field] }));
    }
    const table = args.metric === "likes" ? "likeDays" : "searchDays";
    const dates = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(); date.setUTCDate(date.getUTCDate() - i);
      return date.toISOString().slice(0, 10);
    });
    const counts = new Map<string, number>();
    for (const day of dates) {
      const rows = await ctx.db.query(table).withIndex("by_day", (q) => q.eq("day", day)).take(1000);
      for (const row of rows) counts.set(row.word, (counts.get(row.word) ?? 0) + row.count);
    }
    return Array.from(counts, ([word, count]) => ({ word, count })).filter((row) => row.count > 0)
      .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word)).slice(0, 25);
  },
});

export const community = query({
  args: { word: v.optional(wordValidator) },
  returns: v.array(v.object({ id: v.id("definitions"), word: v.string(), author: v.string(), definition: v.string(), partOfSpeech: v.optional(v.string()), example: v.optional(v.string()) })),
  handler: async (ctx, args) => {
    const rows = args.word ? await ctx.db.query("definitions").withIndex("by_word", (q) => q.eq("word", key(args.word!))).order("desc").take(100)
      : await ctx.db.query("definitions").order("desc").take(100);
    return rows.map(({ _id, word, author, definition, partOfSpeech, example }) => ({ id: _id, word, author, definition, partOfSpeech, example }));
  },
});

export const addDefinition = mutation({
  args: { word: wordValidator, definition: v.string(), partOfSpeech: v.optional(v.string()), example: v.optional(v.string()) },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await user(ctx);
    const word = validWord(args.word);
    const definition = args.definition.trim();
    if (!definition || definition.length > 1000) throw new Error("Write a definition between 1 and 1,000 characters.");
    if ((args.partOfSpeech?.length ?? 0) > 40 || (args.example?.length ?? 0) > 500) throw new Error("Part of speech or example is too long.");
    await ctx.db.insert("definitions", { word, userId, author: await author(ctx, userId), definition, partOfSpeech: args.partOfSpeech?.trim() || undefined, example: args.example?.trim() || undefined });
    return null;
  },
});

export const sentences = query({
  args: { word: wordValidator },
  returns: v.array(v.object({ id: v.id("sentences"), author: v.string(), text: v.string(), votes: v.number(), voted: v.boolean() })),
  handler: async (ctx, args) => {
    const word = key(args.word);
    const userId = await getAuthUserId(ctx);
    const rows = await ctx.db.query("sentences").withIndex("by_word_votes", (q) => q.eq("word", word)).order("desc").take(50);
    return Promise.all(rows.map(async (row) => {
      const vote = userId ? await ctx.db.query("sentenceVotes").withIndex("by_user_sentence", (q) => q.eq("userId", userId).eq("sentenceId", row._id)).unique() : null;
      return { id: row._id, author: row.author, text: row.text, votes: row.votes, voted: !!vote };
    }));
  },
});

export const addSentence = mutation({
  args: { word: wordValidator, text: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await user(ctx);
    const word = validWord(args.word);
    const text = args.text.trim();
    if (!text || text.length > 500) throw new Error("Write a sentence between 1 and 500 characters.");
    await ctx.db.insert("sentences", { word, userId, author: await author(ctx, userId), text, votes: 0 });
    return null;
  },
});

export const voteSentence = mutation({
  args: { id: v.id("sentences") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await user(ctx);
    const row = await ctx.db.get("sentences", args.id);
    if (!row) throw new Error("This sentence no longer exists.");
    const vote = await ctx.db.query("sentenceVotes").withIndex("by_user_sentence", (q) => q.eq("userId", userId).eq("sentenceId", args.id)).unique();
    if (vote) {
      await ctx.db.delete("sentenceVotes", vote._id);
      await ctx.db.patch("sentences", row._id, { votes: Math.max(0, row.votes - 1) });
    } else {
      await ctx.db.insert("sentenceVotes", { userId, sentenceId: args.id });
      await ctx.db.patch("sentences", row._id, { votes: row.votes + 1 });
    }
    return null;
  },
});
