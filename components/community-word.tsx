"use client";

import Link from "next/link";
import { CommunityDefinitions, Sentences, WordActions } from "@/components/word";
import { wordPath } from "@/lib/dictionary";

export default function CommunityWord({ word }: { word: string }) {
  return <div className="page"><div className="word-top"><Link href="/community" className="text-link">← Community</Link><Link className="text-link" href={wordPath(word)}>Official dictionary ↗</Link></div><div className="entry-heading"><div><span className="eyebrow">COMMUNITY WORD</span><h1>{word}<span>.</span></h1></div><WordActions word={word}/></div><CommunityDefinitions word={word}/><Sentences word={word}/></div>;
}
