"use client";

import Link from "next/link";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import { Empty, WordLink } from "@/components/ui";

function Favorite({ word, note }: { word: string; note: string }) {
  const [value, setValue] = useState(note);
  const [message, setMessage] = useState("");
  const save = useMutation(api.words.saveNote);
  const remove = useMutation(api.words.toggleFavorite);
  return <article className="list-card favorite-card"><div><h3><WordLink word={word}/></h3><label>Your personal definition / note<textarea value={value} maxLength={2000} onChange={(event) => setValue(event.target.value)} placeholder="What does this word mean to you?"/></label><small>Only you can see this note.</small>{message && <p role="status">{message}</p>}</div><div className="favorite-actions"><button className="button secondary" onClick={async () => { try { await save({ word, note: value }); setMessage("Note saved."); } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save."); } }}>Save note</button><button className="quiet" onClick={async () => { try { await remove({ word }); } catch (error) { setMessage(error instanceof Error ? error.message : "Could not remove."); } }}>Remove ☆</button></div></article>;
}

export default function Favorites() {
  const { isAuthenticated } = useConvexAuth();
  const rows = useQuery(api.words.favorites, {});
  return <div className="page"><div className="intro"><div><p className="eyebrow"><span className="dot"/> A LITTLE COLLECTION OF YOU.</p><h1>Good words<br/><em>are worth keeping<span>.</span></em></h1><p>Save what speaks to you and give it a meaning of your own.</p></div><span className="hero-mark" aria-hidden="true">☆</span></div><section className="section"><div className="section-title"><h2>Your favorites<span>.</span></h2></div>{!isAuthenticated ? <div className="empty"><h3>Keep the words that stay with you.</h3><p>Sign in to save words and write private notes.</p><Link className="button" href="/signin?next=/favorites">Sign in ↗</Link></div> : rows?.length ? <div className="stack">{rows.map((row) => <Favorite key={row.word} {...row}/>)}</div> : <Empty title={rows === undefined ? "Loading favorites..." : "A little empty, for now."} text={rows === undefined ? "Finding your words." : "Tap the star on any word to start your collection."}/>}</section></div>;
}
