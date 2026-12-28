import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({}),
  numbers: defineTable({
    value: v.number(),
  }),
  words: defineTable({
    word: v.string(), likeCount: v.number(), searchCount: v.number(),
  }).index("by_word", ["word"]).index("by_likes", ["likeCount"]).index("by_searches", ["searchCount"]),
  likes: defineTable({ userId: v.id("users"), word: v.string(), day: v.string() })
    .index("by_user_word", ["userId", "word"]),
  favorites: defineTable({ userId: v.id("users"), word: v.string(), note: v.string() })
    .index("by_user_word", ["userId", "word"]),
  definitions: defineTable({
    word: v.string(), userId: v.id("users"), author: v.string(), definition: v.string(),
    partOfSpeech: v.optional(v.string()), example: v.optional(v.string()),
  }).index("by_word", ["word"]),
  sentences: defineTable({
    word: v.string(), userId: v.id("users"), author: v.string(), text: v.string(), votes: v.number(),
  }).index("by_word_votes", ["word", "votes"]),
  sentenceVotes: defineTable({ userId: v.id("users"), sentenceId: v.id("sentences") })
    .index("by_user_sentence", ["userId", "sentenceId"]),
  searchDays: defineTable({ word: v.string(), day: v.string(), count: v.number() })
    .index("by_word_day", ["word", "day"]).index("by_day", ["day"]),
  likeDays: defineTable({ word: v.string(), day: v.string(), count: v.number() })
    .index("by_word_day", ["word", "day"]).index("by_day", ["day"]),
  searchEvents: defineTable({ word: v.string(), key: v.string(), time: v.number() })
    .index("by_key_word", ["key", "word"]),
});
