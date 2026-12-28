# Wordinary

<img src="public/wordinary.svg" alt="Wordinary logo" width="96" height="96">

**Live app:** [wordinary-dictionary.vercel.app](https://wordinary-dictionary.vercel.app)

**Make words extraordinary.** Wordinary is a mobile-first, desktop-friendly English dictionary that combines reference material with social word discovery. Browse, search, and share without an account; sign in to save words and contribute.

## Features

| Feature | What you can do |
| --- | --- |
| Home and dictionary | Search for an English word, jump to a random word, or open a shareable entry. Entries show available meanings, examples, synonyms, antonyms, phonetics, pronunciation audio, and origin information. |
| Word reels | Discover words in a vertical, swipeable feed with desktop scrolling, previous/next controls, and arrow-key navigation. The order changes each time you revisit; open a detail sheet or the full entry. Reels are word cards, not videos. |
| Likes, favorites, and notes | Sign in to like or favorite a word and write a personal definition or note on the Favorites page. Notes are private; each user can like or favorite a word once. |
| Sharing | Share a public word link without signing in. The app uses native sharing when available and falls back to copying the link. |
| Community definitions | Browse user-generated definitions or sign in to submit one, optionally with a part of speech and example. Definitions with the same spelling are grouped together and are separate from dictionary data. |
| Sentence threads | Read how others use a word, or sign in to post a sentence and upvote examples. |
| Trends | See the most-liked and most-searched words, with all-time and rolling seven-day views. |

The interface defaults to dark mode and includes a light reading theme. The home page, dictionary entries, reels, trends, community pages, and sharing are public; likes, favorites, private notes, posting, and voting require sign-in.

## Getting started

Use Node.js 20.9 or newer and npm. The project uses Next.js 16, React 19, TypeScript, Tailwind CSS 4, and Convex for data and username/password authentication.

```sh
npm install
npm run dev
```

The dev command starts Next.js and Convex together. Follow the Convex CLI prompts to select or create a development deployment. It configures the local environment; `NEXT_PUBLIC_CONVEX_URL` is the public Convex deployment URL. Keep `.env.local` out of version control. No dictionary API key is required.

## Checks

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

The test suite covers dictionary normalization and validation, guest access, likes and favorites, private notes, community definitions, sentence votes, and trend filtering. To serve a built app locally, run `npm start` after `npm run build`.

## Project layout

| Path | Purpose |
| --- | --- |
| `app/` | Next.js routes, layout, and global styles |
| `app/api/dictionary/[word]/route.ts` | Server-side dictionary lookup and error handling |
| `components/` | Shared navigation, word entries and actions, and community UI |
| `lib/dictionary.ts` | Dictionary types, normalization, URL helpers, and the curated discovery list |
| `convex/schema.ts` | Data tables and indexes |
| `convex/words.ts` | Likes, favorites, private notes, searches, trends, definitions, and sentence voting |
| `convex/auth.ts` and `lib/` | Existing Convex username/password authentication and Next.js integration |
| `tests/` | Vitest tests for dictionary helpers and Convex behavior |

## Dictionary and attribution

English dictionary data comes from the [Free Dictionary API](https://dictionaryapi.dev/) at `https://api.dictionaryapi.dev/api/v2/entries/en/<word>`. The app displays supplied dictionary sources and licenses, as well as pronunciation attribution when provided. Not every entry includes audio, examples, or origin information; unavailable fields are not filled in.

The API does not document a random-word or autocomplete endpoint. Random discovery and reels use a curated local word list rather than claiming to provide an exhaustive random selection. Successful explicit searches are counted for trends; initial page loads, direct entry visits, and failed searches are not. Repeated successful searches for the same word in a browser session are deduplicated for one minute. Community definitions are user-generated and do not replace dictionary data.
