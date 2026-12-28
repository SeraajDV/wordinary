"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Entry, useDictionary, WordActions } from "@/components/word";
import { discoveryWords, wordPath } from "@/lib/dictionary";

const words = [...new Set(discoveryWords)];

function Reel({ word, active, open, onOpen }: { word: string; active: boolean; open: boolean; onOpen: (open: boolean) => void }) {
  const { entries, error, retry } = useDictionary(word, active);
  return <><div className="reel-content"><span className="eyebrow"><span className="dot"/> A WORD WORTH KNOWING.</span><h2>{word}<span>.</span></h2><p className="phonetic">{entries?.[0]?.phonetic ?? entries?.[0]?.phonetics?.find((item) => item.text)?.text ?? "A little more extraordinary."}</p><p>{entries?.[0]?.meanings[0]?.partOfSpeech ?? "Discover something new"}</p>{error ? <button className="button secondary" onClick={retry}>Retry dictionary ↗</button> : <button className="button secondary" onClick={() => onOpen(true)}>See the meaning ↗</button>}<Link href={wordPath(word)} className="text-link">Open full entry ↗</Link></div><WordActions word={word}/>{open && <div className="sheet" role="dialog" aria-modal="true" aria-label={`Meaning of ${word}`} onKeyDown={(event) => { if (event.key === "Escape") { event.stopPropagation(); onOpen(false); } }}><button className="quiet sheet-close" onClick={() => onOpen(false)} autoFocus>Close ×</button><div className="sheet-scroll"><Entry entry={entries?.[0]} word={word}/>{!entries && <p>{error ?? "Loading definition..."}</p>}<Link className="text-link" href={wordPath(word)}>Read more & share a sentence ↗</Link></div></div>}</>;
}

export default function Reels() {
  const [active, setActive] = useState(0);
  const [openWord, setOpenWord] = useState<string | null>(null);
  const refs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const observer = new IntersectionObserver((items) => { for (const item of items) if (item.isIntersecting) { setActive(Number(item.target.getAttribute("data-index"))); setOpenWord(null); } }, { threshold: 0.6 });
    refs.current.forEach((item) => { if (item) observer.observe(item); });
    return () => observer.disconnect();
  }, []);
  const go = (index: number) => { setOpenWord(null); refs.current[index]?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" }); };
  return <div className="reel-page"><div className="reel-header"><div><p className="eyebrow">A LITTLE MORE CURIOUS.</p><h1>Word reels<span>.</span></h1></div><div><button className="quiet" onClick={() => go(Math.max(0, active - 1))} disabled={active === 0} aria-label="Previous word">↑</button><button className="quiet" onClick={() => go(Math.min(words.length - 1, active + 1))} disabled={active === words.length - 1} aria-label="Next word">↓</button></div></div><div className="reel-feed" tabIndex={0} aria-label="Word reels; use arrow keys to move between words" onKeyDown={(event) => { if (event.target !== event.currentTarget) return; if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); go(Math.max(0, Math.min(words.length - 1, active + (event.key === "ArrowDown" ? 1 : -1)))); } }}>{words.map((word, index) => <article key={word} data-index={index} ref={(node) => { refs.current[index] = node; }} className="reel-card"><Reel word={word} active={index === active} open={openWord === word && index === active} onOpen={(open) => setOpenWord(open ? word : null)}/></article>)}</div></div>;
}
