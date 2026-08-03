import { Sparkles } from "lucide-react";
import { Badge } from "../../../components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import type { GenerateFlashcardsResponse } from "../../../types/flashcard";

interface GeneratedDeckPreviewProps {
  result: GenerateFlashcardsResponse | null;
}

export function GeneratedDeckPreview({ result }: GeneratedDeckPreviewProps) {
  if (!result) {
    return (
      <Card className="h-full">
      <CardHeader>
        <CardTitle>Preview</CardTitle>
        <CardDescription>Generated decks appear here before saving.</CardDescription>
      </CardHeader>
        <CardContent className="flex min-h-72 items-center justify-center text-center text-sm text-muted-foreground">
          <div>
            <Sparkles className="mx-auto mb-3 h-8 w-8" aria-hidden />
            Add source content and generate a structured deck.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{result.deck.title}</CardTitle>
        <CardDescription>
          {result.summary} Save this deck to use it in Flashcards, Study, Quiz, and Progress.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge variant="success">{result.deck.cards.length} cards</Badge>
          {result.topics.map((topic) => (
            <Badge key={topic} variant="outline">
              {topic}
            </Badge>
          ))}
        </div>
        <div className="space-y-3">
          {result.deck.cards.slice(0, 6).map((card) => (
            <div className="rounded-md border p-3" key={card.id}>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Badge>{card.difficulty}</Badge>
                <Badge variant="outline">{card.type.replace("_", " ")}</Badge>
              </div>
              <p className="text-sm font-medium">{card.question}</p>
              <p className="mt-2 text-sm text-muted-foreground">{card.answer}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
