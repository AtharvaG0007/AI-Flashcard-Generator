import { ArrowUpRight, BookOpen, Brain, Layers3, RefreshCcw, Tags, WandSparkles } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { EmptyState } from "../../components/shared/empty-state";
import { PageHeader } from "../../components/shared/page-header";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Loader } from "../../components/ui/loader";
import { formatRelativeDate } from "../../utils/format";
import { getDeckCards, useDecks } from "../flashcards/use-decks";

function DashboardPage() {
  const { data: decks = [], isError, isLoading, refetch } = useDecks();
  const cards = useMemo(() => getDeckCards(decks), [decks]);
  const topics = useMemo(
    () => Array.from(new Set(cards.map((card) => card.topic).filter(Boolean))),
    [cards],
  );
  const difficultyRows = useMemo(() => {
    const counts = { easy: 0, hard: 0, medium: 0 };
    cards.forEach((card) => {
      counts[card.difficulty] += 1;
    });

    return [
      { count: counts.easy, label: "Easy" },
      { count: counts.medium, label: "Medium" },
      { count: counts.hard, label: "Hard" },
    ].map((row) => ({
      ...row,
      percent: cards.length ? Math.round((row.count / cards.length) * 100) : 0,
    }));
  }, [cards]);
  const stats = [
    { icon: BookOpen, label: "Active decks", value: decks.length.toString() },
    { icon: Brain, label: "Saved cards", value: cards.length.toString() },
    { icon: Tags, label: "Topics", value: topics.length.toString() },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <Link to="/generate">
            <Button>
              <WandSparkles className="h-4 w-4" aria-hidden />
              Generate deck
            </Button>
          </Link>
        }
        description="Create, review, and improve study decks from one workspace."
        title="Dashboard"
      />
      {isLoading ? (
        <Card>
          <CardContent className="flex min-h-72 items-center justify-center p-6">
            <Loader label="Loading workspace" />
          </CardContent>
        </Card>
      ) : isError ? (
        <EmptyState
          action="Retry"
          description="Your saved decks could not be loaded. Check the server connection and try again."
          icon={RefreshCcw}
          onAction={() => void refetch()}
          title="Could not load dashboard"
        />
      ) : !decks.length ? (
        <EmptyState
          action="Generate deck"
          actionHref="/generate"
          description="No demo decks are shown here anymore. Generate and save a deck to populate your workspace."
          icon={Layers3}
          title="Your workspace is empty"
        />
      ) : (
        <>
          <section className="grid gap-4 md:grid-cols-3">
            {stats.map((stat) => (
              <Card key={stat.label}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <CardDescription>{stat.label}</CardDescription>
                  <stat.icon className="h-4 w-4 text-muted-foreground" aria-hidden />
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-semibold">{stat.value}</p>
                </CardContent>
              </Card>
            ))}
          </section>
          <section className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
            <Card>
              <CardHeader>
                <CardTitle>Recent decks</CardTitle>
                <CardDescription>Continue from your latest saved material.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {decks.slice(0, 5).map((deck) => (
                  <Link
                    className="group flex flex-col gap-3 rounded-md border bg-background/60 p-4 transition-colors hover:border-accent/70 hover:bg-secondary/70 sm:flex-row sm:items-center sm:justify-between"
                    key={deck.id}
                    to="/flashcards"
                  >
                    <div>
                      <p className="font-medium">{deck.title}</p>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">{deck.description}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge variant="outline">{deck.cards.length} cards</Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeDate(deck.updatedAt)}
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Study mix</CardTitle>
                <CardDescription>Distribution by generated difficulty.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {difficultyRows.map((row) => (
                  <div key={row.label}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span>{row.label}</span>
                      <span className="text-muted-foreground">
                        {row.percent}% - {row.count} cards
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-secondary">
                      <div
                        className="h-2 rounded-full bg-accent"
                        style={{ width: `${row.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>
        </>
      )}
    </div>
  );
}

export default DashboardPage;
