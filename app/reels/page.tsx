"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Entry, useDictionary, WordActions } from "@/components/word";
import { discoveryWords, shuffleReelWords, wordPath } from "@/lib/dictionary";

function Reel({ word, active, open, onOpen }: { word: string; active: boolean; open: boolean; onOpen: (open: boolean) => void }) {
  const { entries, error, retry } = useDictionary(word, active);
  return <><div className="reel-content"><span className="eyebrow"><span className="dot"/> A WORD WORTH KNOWING.</span><h2>{word}<span>.</span></h2><p className="phonetic">{entries?.[0]?.phonetic ?? entries?.[0]?.phonetics?.find((item) => item.text)?.text ?? "A little more extraordinary."}</p><p>{entries?.[0]?.meanings[0]?.partOfSpeech ?? "Discover something new"}</p>{error ? <button className="button secondary" onClick={retry}>Retry dictionary ↗</button> : <button className="button secondary" onClick={() => onOpen(true)}>See the meaning ↗</button>}<Link href={wordPath(word)} className="text-link">Open full entry ↗</Link></div><WordActions word={word}/>{open && <div className="sheet" role="dialog" aria-modal="true" aria-label={`Meaning of ${word}`} onKeyDown={(event) => { if (event.key === "Escape") { event.stopPropagation(); onOpen(false); } }}><button className="quiet sheet-close" onClick={() => onOpen(false)} autoFocus>Close ×</button><div className="sheet-scroll"><Entry entry={entries?.[0]} word={word}/>{!entries && <p>{error ?? "Loading definition..."}</p>}<Link className="text-link" href={wordPath(word)}>Read more & share a sentence ↗</Link></div></div>}</>;
}

export default function Reels() {
  const pathname = usePathname();
  const [words, setWords] = useState<string[] | null>(null);
  const [active, setActive] = useState(0);
  const [openWord, setOpenWord] = useState<string | null>(null);
  const refs = useRef<(HTMLElement | null)[]>([]);
  const lastFirst = useRef<string | null>(null);
  useEffect(() => {
    if (pathname !== "/reels") return;
    const shuffle = () => {
      const previous = lastFirst.current ?? sessionStorage.getItem("wordinary-reel-first");
      const next = shuffleReelWords(discoveryWords, previous ? [previous] : undefined);
      if (next[0]) {
        lastFirst.current = next[0];
        sessionStorage.setItem("wordinary-reel-first", next[0]);
      }
      setWords(next);
      setActive(0);
      setOpenWord(null);
    };
    const frame = window.requestAnimationFrame(shuffle);
    const restore = (event: PageTransitionEvent) => { if (event.persisted) shuffle(); };
    window.addEventListener("pageshow", restore);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener("pageshow", restore); };
  }, [pathname]);
  useEffect(() => {
    if (!words) return;
    const observer = new IntersectionObserver((items) => { for (const item of items) if (item.isIntersecting) { setActive(Number(item.target.getAttribute("data-index"))); setOpenWord(null); } }, { threshold: 0.6 });
    refs.current.forEach((item) => { if (item) observer.observe(item); });
    return () => observer.disconnect();
  }, [words]);
  const go = (index: number) => { setOpenWord(null); refs.current[index]?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" }); };
  return <div className="reel-page"><div className="reel-header"><div><p className="eyebrow">A LITTLE MORE CURIOUS.</p><h1>Word reels<span>.</span></h1></div><div><button className="quiet" onClick={() => go(Math.max(0, active - 1))} disabled={active === 0 || !words} aria-label="Previous word">↑</button><button className="quiet" onClick={() => go(Math.min((words?.length ?? 1) - 1, active + 1))} disabled={!words || active === words.length - 1} aria-label="Next word">↓</button></div></div>{words ? <div className="reel-feed" key={words[0]} tabIndex={0} aria-label="Word reels; use arrow keys to move between words" onKeyDown={(event) => { if (event.target !== event.currentTarget) return; if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); go(Math.max(0, Math.min(words.length - 1, active + (event.key === "ArrowDown" ? 1 : -1)))); } }}>{words.map((word, index) => <article key={word} data-index={index} ref={(node) => { refs.current[index] = node; }} className="reel-card"><Reel word={word} active={index === active} open={openWord === word && index === active} onOpen={(open) => setOpenWord(open ? word : null)}/></article>)}</div> : <p role="status">Shuffling your words...</p>}</div>;
}
