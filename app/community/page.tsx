"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import { Empty, WordLink } from "@/components/ui";

export default function Community() {
  const params = useSearchParams();
  const selected = params.get("word") ?? "";
  const [word, setWord] = useState(selected);
  const [definition, setDefinition] = useState("");
  const [part, setPart] = useState("");
  const [example, setExample] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const { isAuthenticated } = useConvexAuth();
  const add = useMutation(api.words.addDefinition);
  const rows = useQuery(api.words.community, {});
  const grouped = new Map<string, typeof rows>();
  for (const row of rows ?? []) { const current = grouped.get(row.word) ?? []; current.push(row); grouped.set(row.word, current); }
  return <div className="page"><div className="intro"><div><p className="eyebrow"><span className="dot"/> BY THE PEOPLE, FOR THE PEOPLE.</p><h1>Words are<br/><em>what we make them<span>.</span></em></h1><p>Your slang, your meaning, your voice. Give a word a new life.</p></div><span className="hero-mark" aria-hidden="true">✳</span></div><section className="section"><div className="section-title"><h2>Make it a word<span>.</span></h2></div>{isAuthenticated ? <form className="community-form" onSubmit={async (event) => { event.preventDefault(); setError(""); setMessage(""); setBusy(true); try { await add({ word, definition, partOfSpeech: part || undefined, example: example || undefined }); setMessage("Your definition is live!"); setDefinition(""); setPart(""); setExample(""); } catch (err) { setError(err instanceof Error ? err.message : "Could not post."); } finally { setBusy(false); } }}><label>Word<input value={word} onChange={(event) => setWord(event.target.value)} maxLength={80} placeholder="e.g. brain glow" required/></label><label>Part of speech <small>(optional)</small><input value={part} onChange={(event) => setPart(event.target.value)} maxLength={40} placeholder="noun, slang, feeling..."/></label><label>Your definition<textarea value={definition} onChange={(event) => setDefinition(event.target.value)} maxLength={1000} placeholder="What does it mean to you?" required/></label><label>Example <small>(optional)</small><input value={example} onChange={(event) => setExample(event.target.value)} maxLength={500} placeholder="Show us how to use it."/></label><button className="button" disabled={busy}>Share your definition ↗</button>{error && <p role="alert">{error}</p>}{message && <p role="status">{message}</p>}</form> : <div className="empty"><h3>Got a definition worth sharing?</h3><p>Sign in to add your words and definitions.</p><Link href={`/signin?next=${encodeURIComponent(`/community${selected ? `?word=${encodeURIComponent(selected)}` : ""}`)}`} className="button">Sign in to contribute ↗</Link></div>}</section><section className="section"><div className="section-title"><h2>Fresh from the community<span>.</span></h2></div>{grouped.size ? <div className="stack">{Array.from(grouped, ([key, items]) => <article key={key} className="list-card"><div><h3><WordLink word={key}/></h3><p>{items?.[0]?.definition}</p><small>{items?.length} {items?.length === 1 ? "definition" : "definitions"} · By {items?.[0]?.author}</small></div><Link className="text-link" href={`/community/${encodeURIComponent(key)}`}>Read all ↗</Link></article>)}</div> : <Empty title={rows === undefined ? "Loading community..." : "A blank page is a good start."} text={rows === undefined ? "Finding your words." : "Be the first to give a word your own meaning."}/>}</section></div>;
}
