import CommunityWord from "@/components/community-word";
import { normalizeWord } from "@/lib/dictionary";

export default async function Page({ params }: { params: Promise<{ word: string }> }) {
  const { word } = await params;
  return <CommunityWord word={normalizeWord(decodeURIComponent(word))}/>;
}
