import Link from "next/link";
import { notFound } from "next/navigation";
import { Empty, WordLink } from "@/components/ui";
import { alphabet, DICTIONARY_PAGE_SIZE, listWordsByLetter } from "@/lib/dictionary";

export default async function LetterPage({ params, searchParams }: {
  params: Promise<{ letter: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const letter = decodeURIComponent((await params).letter).toLowerCase();
  if (!alphabet.includes(letter)) notFound();
  const requested = Number.parseInt((await searchParams).page ?? "1", 10);
  let words: string[] = [];
  let failed = false;
  try { words = await listWordsByLetter(letter); } catch { failed = true; }
  const pages = Math.max(1, Math.ceil(words.length / DICTIONARY_PAGE_SIZE));
  const page = Math.min(Math.max(Number.isFinite(requested) ? requested : 1, 1), pages);
  const visible = words.slice((page - 1) * DICTIONARY_PAGE_SIZE, page * DICTIONARY_PAGE_SIZE);
  const href = (target: number) => `/dictionary/${letter}${target > 1 ? `?page=${target}` : ""}`;
  const index = alphabet.indexOf(letter);
  return <div className="page">
    <div className="word-top"><Link className="button secondary" href="/dictionary">← All letters</Link><span className="eyebrow">PAGE {page} OF {pages}</span></div>
    <h1>{letter.toUpperCase()}<span>.</span></h1>
    <nav className="filters letter-strip" aria-label="Jump to a letter"><div>{alphabet.map((item) => <Link key={item} href={`/dictionary/${item}`} className={item === letter ? "pill active" : "pill"} aria-current={item === letter ? "page" : undefined}>{item.toUpperCase()}</Link>)}</div></nav>
    <section className="section">
      {visible.length ? <div className="word-grid dict-grid">{visible.map((word) => <div className="word-tile" key={word}><strong><WordLink word={word}/></strong></div>)}</div>
        : <Empty title={failed ? "The word list is unavailable." : "No words found."} text={failed ? "Please try again in a moment." : "Try another letter."}/>}
    </section>
    {pages > 1 && <div className="filters pager">
      {page > 1 ? <Link className="button secondary" href={href(page - 1)}>← Previous</Link> : <span/>}
      {page < pages ? <Link className="button" href={href(page + 1)}>Next →</Link> : index < alphabet.length - 1 ? <Link className="button" href={`/dictionary/${alphabet[index + 1]}`}>Next letter →</Link> : <span/>}
    </div>}
  </div>;
}
