import WordPage from "@/components/word-page";
import { normalizeWord } from "@/lib/dictionary";

export default async function Page({ params }: { params: Promise<{ word: string }> }) {
  const { word } = await params;
  return <WordPage word={normalizeWord(decodeURIComponent(word))}/>;
}
