import { redirect } from "next/navigation";
import { normalizeWord, wordPath } from "@/lib/dictionary";

export default async function Search({ searchParams }: { searchParams: Promise<{ word?: string }> }) {
  const { word } = await searchParams;
  if (!word || !normalizeWord(word)) redirect("/");
  redirect(`${wordPath(word)}?searched=1`);
}
