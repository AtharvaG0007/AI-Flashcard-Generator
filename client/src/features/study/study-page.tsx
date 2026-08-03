import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, BookOpenCheck, RefreshCcw, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { EmptyState } from "../../components/shared/empty-state";
import { PageHeader } from "../../components/shared/page-header";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Loader } from "../../components/ui/loader";
import { useKeyboardShortcut } from "../../hooks/use-keyboard-shortcut";
import { getDeckCards, useDecks } from "../flashcards/use-decks";

function StudyPage() {
  const { data: decks = [], isError, isLoading, refetch } = useDecks();
  const cards = useMemo(() => getDeckCards(decks), [decks]);
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [ratings, setRatings] = useState<Record<string, string>>({});
  const card = cards[index];
  const move = useCallback((direction: number) => {
    if (!cards.length) return;

    setIndex((current) => (current + direction + cards.length) % cards.length);
    setIsFlipped(false);
  }, [cards.length]);

  useEffect(() => {
    if (!cards.length) {
      setIndex(0);
      return;
    }

    if (index >= cards.length) {
      setIndex(0);
    }
  }, [cards.length, index]);

  useKeyboardShortcut(" ", () => {
    if (cards.length) setIsFlipped((value) => !value);
  }, false);
  useKeyboardShortcut("ArrowRight", () => move(1), false);
  useKeyboardShortcut("ArrowLeft", () => move(-1), false);

  function rateCard(label: string) {
    if (!card) return;

    setRatings((state) => ({ ...state, [card.id]: label }));
    move(1);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        description="Flip saved cards, rate confidence, and keep review momentum."
        title="Study mode"
      />
      {isLoading ? (
        <Card className="mx-auto max-w-3xl">
          <CardContent className="flex min-h-96 items-center justify-center p-6">
            <Loader label="Loading study cards" />
          </CardContent>
        </Card>
      ) : isError ? (
        <EmptyState
          action="Retry"
          description="Study cards could not be loaded. Check the server connection and try again."
          icon={RefreshCcw}
          onAction={() => void refetch()}
          title="Could not start study mode"
        />
      ) : !card ? (
        <EmptyState
          action="Generate deck"
          actionHref="/generate"
          description="Study mode starts after you generate and save at least one deck."
          icon={BookOpenCheck}
          title="No cards ready to study"
        />
      ) : (
        <div className="mx-auto max-w-3xl space-y-4">
          <Card>
            <CardContent className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex flex-wrap gap-2">
                  <Badge>{card.topic}</Badge>
                  <Badge variant="outline">
                    {index + 1} / {cards.length}
                  </Badge>
                  {ratings[card.id] ? <Badge variant="success">{ratings[card.id]}</Badge> : null}
                </div>
                <Button
                  aria-label="Flip card"
                  onClick={() => setIsFlipped((value) => !value)}
                  size="icon"
                  variant="ghost"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden />
                </Button>
              </div>
              <div className="[perspective:1200px]">
                <motion.button
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  aria-label={isFlipped ? "Show question" : "Show answer"}
                  aria-pressed={isFlipped}
                  className="relative min-h-80 w-full rounded-lg text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  initial={false}
                  onClick={() => setIsFlipped((value) => !value)}
                  style={{ transformStyle: "preserve-3d" }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                  type="button"
                  whileTap={reduceMotion ? undefined : { scale: 0.99 }}
                >
                  <div
                    aria-hidden={isFlipped}
                    className="grid min-h-80 place-items-center rounded-lg border bg-secondary/50 p-6 transition-colors hover:border-accent/70 [backface-visibility:hidden] [-webkit-backface-visibility:hidden]"
                  >
                    <div>
                      <span className="mb-4 inline-flex rounded-md bg-background px-2 py-1 text-xs font-medium text-muted-foreground">
                        Question
                      </span>
                      <p className="mx-auto max-w-xl text-xl font-semibold leading-8">{card.question}</p>
                    </div>
                  </div>
                  <div
                    aria-hidden={!isFlipped}
                    className="absolute inset-0 grid min-h-80 place-items-center rounded-lg border bg-primary p-6 text-primary-foreground [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(180deg)]"
                  >
                    <div>
                      <span className="mb-4 inline-flex rounded-md bg-primary-foreground/15 px-2 py-1 text-xs font-medium text-primary-foreground">
                        Answer
                      </span>
                      <p className="mx-auto max-w-xl text-xl font-semibold leading-8">{card.answer}</p>
                    </div>
                  </div>
                </motion.button>
              </div>
              {isFlipped && card.explanation ? (
                <p className="mt-4 text-sm leading-6 text-muted-foreground">{card.explanation}</p>
              ) : null}
            </CardContent>
          </Card>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button onClick={() => move(-1)} variant="outline">
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Previous
            </Button>
            <div className="grid grid-cols-3 gap-2 sm:flex">
              {["Again", "Good", "Easy"].map((label) => (
                <Button
                  key={label}
                  onClick={() => rateCard(label)}
                  variant={label === "Good" ? "default" : "secondary"}
                >
                  {label}
                </Button>
              ))}
            </div>
            <Button onClick={() => move(1)} variant="outline">
              Next
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudyPage;
