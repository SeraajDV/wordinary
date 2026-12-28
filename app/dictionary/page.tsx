import Link from "next/link";
import { alphabet } from "@/lib/dictionary";

export const metadata = { title: "Dictionary · Wordinary" };

export default function DictionaryHome() {
  return <div className="page">
    <div className="intro"><div>
      <p className="eyebrow"><span className="dot"/> BROWSE THE DICTIONARY.</p>
      <h1>Pick a<br/><em>letter<span>.</span></em></h1>
      <p>Choose the letter you want to start with and flick through the words, A to Z.</p>
    </div><span className="hero-mark" aria-hidden="true">Aa</span></div>
    <nav className="letter-grid" aria-label="Choose a starting letter">
      {alphabet.map((letter) => <Link key={letter} href={`/dictionary/${letter}`} className="letter-tile" aria-label={`Words starting with ${letter.toUpperCase()}`}>{letter.toUpperCase()}</Link>)}
    </nav>
  </div>;
}
