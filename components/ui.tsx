"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useConvexAuth } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { normalizeWord, wordPath } from "@/lib/dictionary";

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isAuthenticated } = useConvexAuth();
  const { signOut } = useAuthActions();
  const light = useSyncExternalStore(
    (notify) => { window.addEventListener("wordinary-theme", notify); return () => window.removeEventListener("wordinary-theme", notify); },
    () => localStorage.getItem("wordinary-theme") === "light", () => false,
  );
  useEffect(() => {
    document.documentElement.dataset.theme = light ? "light" : "dark";
  }, [light]);
  const toggleTheme = () => { localStorage.setItem("wordinary-theme", light ? "dark" : "light"); window.dispatchEvent(new Event("wordinary-theme")); };
  const links = [
    ["/", "Home", "⌂"], ["/reels", "Reels", "▤"], ["/trends", "Trends", "↗"], ["/dictionary", "Dictionary", "✎"],
    ["/community", "Community", "✳"], ["/favorites", "Favorites", "☆"],
  ];
  const isActive = (href: string) => pathname === href || (href === "/dictionary" && pathname.startsWith("/dictionary/"));
  return (
    <div className="shell">
      <aside className="sidebar">
        <Link href="/" className="logo" aria-label="Wordinary home">Wordinary<span>.</span></Link>
        <p className="tagline">WORDS WORTH KNOWING.</p>
        <nav aria-label="Main navigation">{links.map(([href, name, icon]) => (
          <Link key={href} href={href} className={isActive(href) ? "nav-link active" : "nav-link"} aria-current={isActive(href) ? "page" : undefined}><span aria-hidden="true">{icon}</span>{name}</Link>
        ))}</nav>
        <div className="sidebar-bottom">
          <button className="quiet" onClick={toggleTheme}>{light ? "☾ Dark mode" : "☀ Light mode"}</button>
          {isAuthenticated ? <button className="quiet" onClick={() => void signOut()}>Sign out</button> : <Link className="button secondary" href={`/signin?next=${encodeURIComponent(pathname)}`}>Sign in / Sign up</Link>}
          <small>Make every word count.</small>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar"><Link href="/" className="logo mobile-logo">Wordinary<span>.</span></Link><span className="top-note">A LITTLE MORE EXTRAORDINARY.</span><button className="quiet mobile-theme" onClick={toggleTheme} aria-label="Toggle reading theme">{light ? "☾" : "☀"}</button>{isAuthenticated ? <button className="quiet" onClick={() => void signOut()}>Sign out</button> : <Link className="header-signin" href={`/signin?next=${encodeURIComponent(pathname)}`}>Sign in <span>↗</span></Link>}</header>
        <main>{children}</main>
        <footer className="footer">Made for curious minds. <a href="https://dictionaryapi.dev/" target="_blank" rel="noreferrer">Dictionary data by Free Dictionary API ↗</a></footer>
      </div>
      <nav className="bottom-nav" aria-label="Mobile navigation">{links.map(([href, name, icon]) => <Link href={href} key={href} className={isActive(href) ? "active" : ""} aria-current={isActive(href) ? "page" : undefined}><span aria-hidden="true">{icon}</span><small>{name}</small></Link>)}</nav>
    </div>
  );
}

export function SearchBox({ compact = false }: { compact?: boolean }) {
  const [value, setValue] = useState("");
  return <form className={compact ? "search compact" : "search"} action="/search"><span aria-hidden="true">⌕</span><input name="word" aria-label="Search for a word" placeholder="Find a word..." autoComplete="off" value={value} onChange={(event) => setValue(event.target.value)} maxLength={80} required/><button aria-label="Search">↗</button></form>;
}

export function WordLink({ word }: { word: string }) { return <Link href={wordPath(word)}>{normalizeWord(word)} <span aria-hidden="true">↗</span></Link>; }

export function Empty({ title, text }: { title: string; text: string }) { return <div className="empty"><span aria-hidden="true">✳</span><h3>{title}</h3><p>{text}</p></div>; }
