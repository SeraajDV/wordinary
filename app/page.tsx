"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { SearchBox } from "@/components/ui";
import { nextRandomWord, wordPath } from "@/lib/dictionary";
import { useState } from "react";

export default function Home() {
  const [random, setRandom] = useState("serendipity");
  const router = useRouter();
  return <div className="page home"><div className="intro"><div><p className="eyebrow"><span className="dot"/> THE DICTIONARY, BUT DIFFERENT.</p><h1>Make words<br/> <em>extraordinary<span>.</span></em></h1><p>Find meaning. Get a little curious. Discover a word you didn’t know you needed.</p></div><span className="hero-mark" aria-hidden="true">✳</span></div><SearchBox/><div className="quick-links"><Link href="/reels" className="button">Explore reels <span>↗</span></Link><button className="button secondary" onClick={() => { const word = nextRandomWord(random); setRandom(word); router.push(wordPath(word)); }}>Surprise me <span>⚄</span></button></div>
  <div className="feature-grid"><section className="feature-card"><div className="feature-top"><span className="eyebrow"><span className="dot coral"/> WORD TO GET LOST IN</span><span>01 / 03</span></div><h2>serendipity<span>.</span></h2><p className="phonetic">/ˌsɛɹ.ənˈdɪp.ɪ.ti/ <span>noun</span></p><p>The occurrence and development of events by chance in a happy or beneficial way.</p><Link href={wordPath("serendipity")} className="text-link">Get to know it ↗</Link><span className="feature-doodle" aria-hidden="true">✳</span></section><section className="feature-card small-feature"><span className="eyebrow">GOOD WORDS TRAVEL.</span><h2>Say it<br/>your way<span>.</span></h2><p>New meanings. Real sentences. A little more you.</p><Link href="/community" className="text-link">Meet the community ↗</Link></section></div>
  <section className="section"><div className="section-title"><h2>For the curious<span>.</span></h2><Link href="/trends" className="text-link">See what’s trending ↗</Link></div><div className="word-grid">{["ephemeral", "eloquent", "resilience"].map((word, index) => <Link className="word-tile" href={wordPath(word)} key={word}><small>0{index + 1} / EXPLORE</small><strong>{word}<span>.</span></strong><span>Discover the word ↗</span></Link>)}</div></section></div>;
}
