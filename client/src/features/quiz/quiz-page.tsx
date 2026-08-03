import { CheckCircle2, ClipboardCheck, RefreshCcw, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "../../components/shared/empty-state";
import { PageHeader } from "../../components/shared/page-header";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Loader } from "../../components/ui/loader";
import { cn } from "../../utils/cn";
import { getDeckCards, useDecks } from "../flashcards/use-decks";

function QuizPage() {
  const { data: decks = [], isError, isLoading, refetch } = useDecks();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const cards = useMemo(() => getDeckCards(decks), [decks]);
  const questions = useMemo(
    () =>
      cards.map((card) => ({
        ...card,
        choices: card.choices ?? ["True", "False", card.answer, "Not enough information"],
      })),
    [cards],
  );
  const score = questions.filter((card) => answers[card.id] === card.answer).length;

  return (
    <div className="space-y-6">
      <PageHeader
        description="Practice saved flashcards with instant scoring and clear answer feedback."
        title="Quiz mode"
      />
      {isLoading ? (
        <Card>
          <CardContent className="flex min-h-72 items-center justify-center p-6">
            <Loader label="Loading quiz questions" />
          </CardContent>
        </Card>
      ) : isError ? (
        <EmptyState
          action="Retry"
          description="Quiz questions could not be loaded. Check the server connection and try again."
          icon={RefreshCcw}
          onAction={() => void refetch()}
          title="Could not load quiz"
        />
      ) : !questions.length ? (
        <EmptyState
          action="Generate deck"
          actionHref="/generate"
          description="Quiz mode uses your saved generated flashcards. Save a deck to begin."
          icon={ClipboardCheck}
          title="No quiz questions yet"
        />
      ) : (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <CardTitle>Mixed review</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="success">
                {score} / {questions.length}
              </Badge>
              <Button onClick={() => setAnswers({})} size="sm" variant="outline">
                <RefreshCcw className="h-4 w-4" aria-hidden />
                Reset
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {questions.map((card) => {
              const selected = answers[card.id];
              const hasAnswered = Boolean(selected);

              return (
                <div className="rounded-lg border bg-background/60 p-4" key={card.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <p className="font-medium leading-6">{card.question}</p>
                    <Badge variant="outline">{card.topic}</Badge>
                  </div>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {card.choices.map((choice) => {
                      const isSelected = selected === choice;
                      const isCorrect = hasAnswered && choice === card.answer;
                      const isWrongSelection = isSelected && selected !== card.answer;

                      return (
                        <Button
                          className={cn(
                            "h-auto min-h-10 justify-start whitespace-normal py-3 text-left",
                            isCorrect && "border-accent bg-accent/10 text-foreground hover:bg-accent/15",
                            isWrongSelection &&
                              "border-destructive bg-destructive/10 text-foreground hover:bg-destructive/15",
                          )}
                          key={choice}
                          onClick={() => setAnswers((state) => ({ ...state, [card.id]: choice }))}
                          variant="outline"
                        >
                          {isCorrect ? <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden /> : null}
                          {isWrongSelection ? <XCircle className="h-4 w-4 shrink-0" aria-hidden /> : null}
                          {choice}
                        </Button>
                      );
                    })}
                  </div>
                  {selected ? (
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      {card.explanation ?? `Correct answer: ${card.answer}`}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default QuizPage;
