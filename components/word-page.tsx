"use client";

import Link from "next/link";
import { CommunityDefinitions, Entry, SearchTracker, Sentences, useDictionary } from "@/components/word";
import { SearchBox } from "@/components/ui";
import { nextRandomWord, wordPath } from "@/lib/dictionary";

export default function WordPage({ word }: { word: string }) {
  const { entries, error, missing, retry } = useDictionary(word);
  return <div className="page word-page"><div className="word-top"><Link href="/" className="text-link">← Back home</Link><SearchBox compact/></div>{!!entries?.length && <SearchTracker word={word}/>}
    {error ? <div className="empty"><h1>Well, that’s a word of trouble<span>.</span></h1><p role="alert">{error}</p><button className="button" onClick={retry}>Try again ↗</button></div> : missing ? <div className="empty"><h1>Not in our dictionary<span>.</span></h1><p>We couldn’t find “{word}” in the dictionary. It might still have a community meaning below.</p><Link className="button secondary" href={wordPath(nextRandomWord(word))}>Try a random word ↗</Link></div> : !entries ? <div className="empty"><h1>Looking it up<span>.</span></h1><p role="status">Finding the meaning of “{word}”...</p></div> : <>{entries.map((entry, index) => <Entry key={`${entry.word}-${index}`} entry={entry} word={word}/>)}</>}
    <CommunityDefinitions word={word}/><Sentences word={word}/></div>;
}
