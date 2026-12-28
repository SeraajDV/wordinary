"use client";

import { useQuery } from "convex/react";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import { Empty, WordLink } from "@/components/ui";

export default function Trends() {
  const [metric, setMetric] = useState<"likes" | "searches">("likes");
  const [period, setPeriod] = useState<"all" | "week">("all");
  const rows = useQuery(api.words.trends, { metric, period });
  return <div className="page"><div className="intro"><div><p className="eyebrow"><span className="dot coral"/> THE WORD ON THE STREET.</p><h1>What’s<br/><em>trending<span>?</span></em></h1><p>Good words get around. Here’s what everyone’s into.</p></div><span className="hero-mark" aria-hidden="true">↗</span></div><div className="filters"><div><button className={metric === "likes" ? "button" : "button secondary"} onClick={() => setMetric("likes")}>♥ Most liked</button><button className={metric === "searches" ? "button" : "button secondary"} onClick={() => setMetric("searches")}>⌕ Most searched</button></div><div><button className={period === "all" ? "pill active" : "pill"} onClick={() => setPeriod("all")}>All time</button><button className={period === "week" ? "pill active" : "pill"} onClick={() => setPeriod("week")}>Last 7 days</button></div></div><section className="section"><div className="section-title"><h2>{metric === "likes" ? "Words people love" : "Words people search"}<span>.</span></h2><span className="eyebrow">LIVE ON WORDINARY</span></div>{rows?.length ? <div className="stack">{rows.map((row, index) => <article className="list-card trend-row" key={row.word}><span className="rank">{String(index + 1).padStart(2, "0")}</span><strong><WordLink word={row.word}/></strong><span>{row.count} {metric === "likes" ? "likes" : "searches"}</span></article>)}</div> : <Empty title={rows === undefined ? "Loading trends..." : "Nothing trending yet."} text={rows === undefined ? "Finding what’s catching on." : "Like or search for a word to put it on the map."}/>}</section></div>;
}
