# Wordinary

A social English dictionary: discover words in reels, share definitions, and save favorites with private notes.

**Live demo:** https://wordinary-dictionary.vercel.app

## Overview

Wordinary combines dictionary lookups with social word discovery. Browsing, searching and sharing work without an account. Signing in unlocks likes, favorites, private notes, community definitions and sentence voting.

## Features

- Dictionary search with meanings, examples, synonyms, antonyms, phonetics, pronunciation audio and origin when the source provides them.
- Random word and A to Z dictionary browsing.
- Word reels: a swipeable vertical feed of word cards.
- Likes, favorites and private personal notes (signed-in users).
- Community definitions and sentence threads with upvotes.
- Trends page with most-liked and most-searched words (all-time and seven-day views).
- Shareable word links (native share, or copy link as a fallback).
- Username/password authentication.

Dictionary data comes from the [Free Dictionary API](https://dictionaryapi.dev/). Random discovery and reels use a curated local word list.

## Tech stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4
- Convex (database, backend functions) and Convex Auth
- Vitest and convex-test

## Getting started

Requires Node.js 20.9+ and npm.

```sh
npm install
npm run dev
```

`npm run dev` starts Convex and Next.js together. Follow the Convex CLI prompts to create or select a development deployment; it writes `NEXT_PUBLIC_CONVEX_URL` to `.env.local`.

Environment variables (names only):

- `NEXT_PUBLIC_CONVEX_URL`: public Convex deployment URL (set by the Convex CLI in development).
- `CONVEX_DEPLOY_KEY`: needed only for production and preview deployments (see `.env.example`).

Other commands:

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm start
```

## Project structure

- `app/`: routes (home, dictionary, words, reels, trends, community, favorites, search, signin) and `api/dictionary/[word]`
- `components/`: word entries, actions and community UI
- `convex/`: schema, auth, word, like, favorite, definition and sentence functions
- `lib/`: dictionary helpers and auth integration
- `tests/`: Vitest tests

## Deployment

Deployed on Vercel. The Convex backend is deployed separately with `CONVEX_DEPLOY_KEY` configured for the build.
