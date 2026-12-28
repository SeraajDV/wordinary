import { lookupWord, normalizeWord } from "@/lib/dictionary";

export async function GET(_request: Request, { params }: { params: Promise<{ word: string }> }) {
  const { word } = await params;
  if (!normalizeWord(word) || normalizeWord(word).length > 80) {
    return Response.json({ error: "Enter a word of 80 characters or fewer." }, { status: 400 });
  }
  try {
    const entries = await lookupWord(word);
    return Response.json(entries, { status: entries.length ? 200 : 404 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Could not load this word." }, { status: 502 });
  }
}
