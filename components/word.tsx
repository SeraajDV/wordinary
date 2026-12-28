"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "@/convex/_generated/api";
import { audioUrl, dictionaryUrl, type DictionaryEntry, normalizeWord, readDictionaryResponse, wordPath } from "@/lib/dictionary";

export function useDictionary(word: string, enabled = true) {
  const [result, setResult] = useState<{ word: string; entries?: DictionaryEntry[]; error?: string; missing?: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    fetch(`/api/dictionary/${encodeURIComponent(normalizeWord(word))}`, { signal: controller.signal })
      .then(async (response) => {
        if ([429, 502, 503, 504].includes(response.status)) {
          const direct = await fetch(dictionaryUrl(word), { signal: controller.signal });
          const entries = await readDictionaryResponse(direct);
          if (!entries.length) setResult({ word, missing: true });
          else setResult({ word, entries });
          return;
        }
        if (response.status === 404) { setResult({ word, missing: true }); return; }
        if (!response.ok) { const data = await response.json(); throw new Error(data.error ?? "Could not load this word."); }
        setResult({ word, entries: await response.json() });
      }).catch((err: unknown) => { if (!controller.signal.aborted) setResult({ word, error: err instanceof Error ? err.message : "Could not load this word." }); });
    return () => controller.abort();
  }, [word, attempt, enabled]);
  const current = result?.word === word ? result : null;
  return { entries: current?.entries ?? null, error: current?.error ?? "", missing: current?.missing ?? false, retry: () => { setResult(null); setAttempt((value) => value + 1); } };
}

export function WordActions({ word }: { word: string }) {
  const { isAuthenticated } = useConvexAuth();
  const state = useQuery(api.words.state, { word });
  const like = useMutation(api.words.toggleLike);
  const favorite = useMutation(api.words.toggleFavorite);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function act(action: "like" | "favorite") {
    if (!isAuthenticated) { router.push(`/signin?next=${encodeURIComponent(wordPath(word))}`); return; }
    setBusy(true);
    try { await (action === "like" ? like : favorite)({ word }); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  async function share() {
    const url = `${window.location.origin}${wordPath(word)}`;
    try {
      if (navigator.share) await navigator.share({ title: `${word} · Wordinary`, text: `Discover “${word}” on Wordinary.`, url });
      else if (navigator.clipboard) { await navigator.clipboard.writeText(url); setMessage("Link copied!"); }
      else setMessage(`Share this link: ${url}`);
    } catch (error) { if (error instanceof Error && error.name !== "AbortError") setMessage(`Could not share. Copy this link: ${url}`); }
  }
  return <><div className="word-actions"><button disabled={busy || state === undefined} onClick={() => void act("like")} aria-pressed={state?.liked ?? false} className={state?.liked ? "selected like" : "like"} aria-label="Like word"><span>♥</span><small>{state?.likes ?? 0}</small></button><button disabled={busy || state === undefined} onClick={() => void act("favorite")} aria-pressed={state?.favorite ?? false} className={state?.favorite ? "selected" : ""} aria-label="Favorite word"><span>☆</span><small>{state?.favorite ? "Saved" : "Save"}</small></button><button onClick={() => void share()} aria-label="Share word"><span>↗</span><small>Share</small></button></div>{message && <p className="action-message" role="status">{message} <button className="quiet" onClick={() => setMessage("")} aria-label="Dismiss">×</button></p>}</>;
}

export function Entry({ entry, word }: { entry?: DictionaryEntry; word: string }) {
  const phonetic = entry?.phonetic || entry?.phonetics?.find((item) => item.text)?.text;
  const audio = entry?.phonetics?.find((item) => item.audio);
  const [audioError, setAudioError] = useState("");
  return <div className="entry"><div className="entry-heading"><div><span className="eyebrow">THE WORD IS</span><h1>{entry?.word ?? word}<span>.</span></h1><p className="phonetic">{phonetic ?? "Pronunciation not available"} {audio && <button aria-label="Play pronunciation" onClick={() => { setAudioError(""); const player = new Audio(audioUrl(audio.audio)); void player.play().catch(() => setAudioError("Audio could not be played.")); }}>▶</button>}</p>{audioError && <p role="status">{audioError}</p>}</div><WordActions word={word}/></div>
    {entry?.meanings.map((meaning, index) => <section className="meaning" key={`${meaning.partOfSpeech}-${index}`}><h2><span>{String(index + 1).padStart(2, "0")}</span> {meaning.partOfSpeech}</h2><ol>{meaning.definitions.map((definition, i) => <li key={i}><p>{definition.definition}</p>{definition.example && <blockquote>“{definition.example}”</blockquote>}{!!definition.synonyms?.length && <p className="tags">Synonyms: {definition.synonyms.map((item) => <Link key={item} href={wordPath(item)}>{item}</Link>)}</p>}{!!definition.antonyms?.length && <p className="tags">Antonyms: {definition.antonyms.map((item) => <Link key={item} href={wordPath(item)}>{item}</Link>)}</p>}</li>)}</ol>{!!meaning.synonyms?.length && <p className="tags">Synonyms: {meaning.synonyms.map((item) => <Link key={item} href={wordPath(item)}>{item}</Link>)}</p>}{!!meaning.antonyms?.length && <p className="tags">Antonyms: {meaning.antonyms.map((item) => <Link key={item} href={wordPath(item)}>{item}</Link>)}</p>}</section>)}
    {entry?.origin && <section className="meaning"><h2>Origin</h2><p>{entry.origin}</p></section>}
    {entry && <p className="attribution">Dictionary data: <a href="https://dictionaryapi.dev/" target="_blank" rel="noreferrer">Free Dictionary API</a>{entry.license && <> · <a href={entry.license.url} target="_blank" rel="noreferrer">{entry.license.name}</a></>}{entry.sourceUrls?.map((url) => <a key={url} href={url} target="_blank" rel="noreferrer"> · Source</a>)}{audio?.license && <> · Audio: <a href={audio.license.url} target="_blank" rel="noreferrer">{audio.license.name}</a>{audio.sourceUrl && <a href={audio.sourceUrl} target="_blank" rel="noreferrer"> / source</a>}</>}</p>}
  </div>;
}

export function SearchTracker({ word }: { word: string }) {
  const track = useMutation(api.words.recordSearch);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("searched") !== "1") return;
    let key = sessionStorage.getItem("wordinary-search");
    if (!key) { key = crypto.randomUUID(); sessionStorage.setItem("wordinary-search", key); }
    void track({ word, key }).catch((error: unknown) => console.error("Could not record search", error));
  }, [word, track]);
  return null;
}

export function CommunityDefinitions({ word }: { word: string }) {
  const definitions = useQuery(api.words.community, { word });
  return <section className="section" id="community"><div className="section-title"><h2>Community definitions<span>.</span></h2><Link className="text-link" href={`/community?word=${encodeURIComponent(word)}`}>Add yours ↗</Link></div>{definitions?.length ? <div className="stack">{definitions.map((item) => <article className="list-card" key={item.id}><div><span className="eyebrow">{item.partOfSpeech ?? "Community definition"}</span><p>{item.definition}</p>{item.example && <blockquote>“{item.example}”</blockquote>}<small>By {item.author}</small></div></article>)}</div> : <p className="muted">No community definitions yet. Give this word your own meaning.</p>}</section>;
}

export function Sentences({ word }: { word: string }) {
  const rows = useQuery(api.words.sentences, { word });
  const add = useMutation(api.words.addSentence);
  const vote = useMutation(api.words.voteSentence);
  const { isAuthenticated } = useConvexAuth();
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  return <section className="section"><div className="section-title"><h2>Use it in a sentence<span>.</span></h2><span className="eyebrow">CLEVER WINS.</span></div>
    {isAuthenticated ? <form className="sentence-form" onSubmit={async (event) => { event.preventDefault(); setError(""); try { await add({ word, text }); setText(""); } catch (err) { setError(err instanceof Error ? err.message : "Could not post."); } }}><input aria-label="Your sentence" value={text} maxLength={500} placeholder={`Try using “${word}” in a sentence...`} onChange={(event) => setText(event.target.value)} required/><button className="button">Post ↗</button></form> : <p className="muted"><Link href={`/signin?next=${encodeURIComponent(wordPath(word))}`}>Sign in</Link> to share a sentence or upvote your favorites.</p>}
    {error && <p role="alert">{error}</p>}<div className="stack">{rows?.map((row) => <article className="list-card" key={row.id}><div><p>“{row.text}”</p><small>By {row.author}</small></div><button className={row.voted ? "vote selected" : "vote"} aria-label="Upvote sentence" aria-pressed={row.voted} onClick={async () => { if (!isAuthenticated) { router.push(`/signin?next=${encodeURIComponent(wordPath(word))}`); return; } try { await vote({ id: row.id }); } catch (err) { setError(err instanceof Error ? err.message : "Could not vote."); } }}>↑ {row.votes}</button></article>)}</div>{rows?.length === 0 && <p className="muted">No sentences yet. The first one could be yours.</p>}</section>;
}
