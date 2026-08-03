import { BarChart3, BookOpen, Layers3, RefreshCcw, Tags } from "lucide-react";
import { useMemo } from "react";
import { EmptyState } from "../../components/shared/empty-state";
import { PageHeader } from "../../components/shared/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Loader } from "../../components/ui/loader";
import { formatPercent } from "../../utils/format";
import { getDeckCards, useDecks } from "../flashcards/use-decks";

function ProgressPage() {
  const { data: decks = [], isError, isLoading, refetch } = useDecks();
  const cards = useMemo(() => getDeckCards(decks), [decks]);
  const topicProgress = useMemo(() => {
    const counts = new Map<string, number>();
    cards.forEach((card) => {
      counts.set(card.topic, (counts.get(card.topic) ?? 0) + 1);
    });

    return Array.from(counts.entries())
      .map(([label, count]) => ({
        count,
        label,
        share: cards.length ? count / cards.length : 0,
      }))
      .sort((left, right) => right.count - left.count);
  }, [cards]);
  const stats = [
    { icon: Layers3, label: "Decks", value: decks.length.toString() },
    { icon: BookOpen, label: "Cards", value: cards.length.toString() },
    { icon: Tags, label: "Topics", value: topicProgress.length.toString() },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        description="Track generated coverage from your saved study material."
        title="Progress"
      />
      {isLoading ? (
        <Card>
          <CardContent className="flex min-h-72 items-center justify-center p-6">
            <Loader label="Loading progress" />
          </CardContent>
        </Card>
      ) : isError ? (
        <EmptyState
          action="Retry"
          description="Progress could not be loaded. Check the server connection and try again."
          icon={RefreshCcw}
          onAction={() => void refetch()}
          title="Could not load progress"
        />
      ) : !cards.length ? (
        <EmptyState
          action="Generate deck"
          actionHref="/generate"
          description="Progress is calculated from saved generated decks. Save a deck to start tracking coverage."
          icon={BarChart3}
          title="No progress data yet"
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
          <Card>
            <CardHeader>
              <CardTitle>Topic coverage</CardTitle>
              <CardDescription>See where your generated cards are concentrated.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {topicProgress.map((item) => (
                <div key={item.label}>
                  <div className="mb-2 flex justify-between gap-3 text-sm">
                    <span className="font-medium">{item.label}</span>
                    <span className="text-muted-foreground">
                      {formatPercent(item.share)} - {item.count} cards
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary">
                    <div className="h-2 rounded-full bg-accent" style={{ width: formatPercent(item.share) }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

export default ProgressPage;
