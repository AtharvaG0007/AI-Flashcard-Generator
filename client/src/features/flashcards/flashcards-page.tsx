import { motion, useReducedMotion } from "framer-motion";
import { Library, RefreshCcw, RotateCcw, Search, SquarePlus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { EmptyState } from "../../components/shared/empty-state";
import { PageHeader } from "../../components/shared/page-header";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Loader } from "../../components/ui/loader";
import { Pagination } from "../../components/ui/pagination";
import { useDebounce } from "../../hooks/use-debounce";
import type { Flashcard } from "../../types/flashcard";
import { formatRelativeDate } from "../../utils/format";
import { getDeckCards, useDecks } from "./use-decks";

const pageSize = 6;

interface FlashcardTileProps {
  card: Flashcard;
  deckTitle: string;
}

function FlashcardTile({ card, deckTitle }: FlashcardTileProps) {
  const reduceMotion = useReducedMotion();
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <Card className="h-full overflow-hidden">
      <CardContent className="p-0">
        <div className="[perspective:1200px]">
          <motion.button
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            aria-label={isFlipped ? "Show question" : "Show answer"}
            aria-pressed={isFlipped}
            className="relative h-80 w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            initial={false}
            onClick={() => setIsFlipped((value) => !value)}
            style={{ transformStyle: "preserve-3d" }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            type="button"
            whileTap={reduceMotion ? undefined : { scale: 0.99 }}
          >
            <div
              aria-hidden={isFlipped}
              className="flex h-full flex-col p-5 [backface-visibility:hidden] [-webkit-backface-visibility:hidden]"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{card.topic}</Badge>
                <Badge variant="outline">{card.difficulty}</Badge>
              </div>
              <div className="flex flex-1 flex-col justify-center py-5">
                <span className="mb-3 text-xs font-medium text-muted-foreground">Question</span>
                <p className="text-base font-semibold leading-7">{card.question}</p>
              </div>
              <div className="flex items-center justify-between border-t pt-4 text-xs text-muted-foreground">
                <span className="max-w-[80%] truncate">{deckTitle}</span>
                <RotateCcw className="h-4 w-4" aria-hidden />
              </div>
            </div>
            <div
              aria-hidden={!isFlipped}
              className="absolute inset-0 flex h-full flex-col bg-primary p-5 text-primary-foreground [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(180deg)]"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-primary-foreground/70">Answer</span>
                <RotateCcw className="h-4 w-4 text-primary-foreground/70" aria-hidden />
              </div>
              <div className="mt-3 flex-1 overflow-y-auto pr-1">
                <p className="text-base font-medium leading-7">{card.answer}</p>
                {card.explanation && card.explanation !== card.answer ? (
                  <p className="mt-4 border-t border-primary-foreground/15 pt-4 text-sm leading-6 text-primary-foreground/80">
                    {card.explanation}
                  </p>
                ) : null}
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-primary-foreground/15 pt-4">
                {card.tags.slice(0, 4).map((tag) => (
                  <Badge className="bg-primary-foreground/15 text-primary-foreground" key={tag}>
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </motion.button>
        </div>
      </CardContent>
    </Card>
  );
}

function FlashcardsPage() {
  const { data: decks = [], isError, isLoading, refetch } = useDecks();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") ?? "";
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState(urlSearch);
  const debouncedQuery = useDebounce(query);
  const cards = useMemo(() => getDeckCards(decks), [decks]);
  const deckTitleById = useMemo(
    () => new Map(decks.map((deck) => [deck.id, deck.title])),
    [decks],
  );
  const filteredCards = useMemo(() => {
    const search = debouncedQuery.trim().toLowerCase();
    if (!search) return cards;

    return cards.filter((card) =>
      [card.question, card.answer, card.topic, ...card.tags].some((value) =>
        value.toLowerCase().includes(search),
      ),
    );
  }, [cards, debouncedQuery]);
  const totalPages = Math.max(1, Math.ceil(filteredCards.length / pageSize));
  const visibleCards = filteredCards.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    setQuery(urlSearch);
    setPage(1);
  }, [urlSearch]);

  function updateSearch(value: string) {
    setQuery(value);
    setPage(1);

    const nextParams = new URLSearchParams(searchParams);
    if (value.trim()) {
      nextParams.set("search", value);
    } else {
      nextParams.delete("search");
    }
    setSearchParams(nextParams, { replace: true });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <Link to="/generate">
            <Button>
              <SquarePlus className="h-4 w-4" aria-hidden />
              New deck
            </Button>
          </Link>
        }
        description="Search, tag, and review your saved generated flashcards."
        title="Flashcards"
      />
      <div className="relative max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label="Search flashcards"
          className="pl-9"
          disabled={!cards.length}
          onChange={(event) => updateSearch(event.target.value)}
          placeholder="Search by topic, tag, question"
          value={query}
        />
      </div>
      {isLoading ? (
        <Card>
          <CardContent className="flex min-h-72 items-center justify-center p-6">
            <Loader label="Loading saved flashcards" />
          </CardContent>
        </Card>
      ) : isError ? (
        <EmptyState
          action="Retry"
          description="Saved decks could not be loaded. Check the server connection and try again."
          icon={RefreshCcw}
          onAction={() => void refetch()}
          title="Could not load flashcards"
        />
      ) : !cards.length ? (
        <EmptyState
          action="Generate deck"
          actionHref="/generate"
          description="Your workspace is empty. Generate and save a deck to see flashcards here."
          icon={Library}
          title="No saved flashcards yet"
        />
      ) : visibleCards.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleCards.map((card) => (
            <FlashcardTile
              card={card}
              deckTitle={`${deckTitleById.get(card.deckId) ?? "Saved deck"} - ${formatRelativeDate(card.createdAt)}`}
              key={card.id}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          action="Clear search"
          description="No saved flashcards match this search. Try a different topic, tag, or question."
          icon={Search}
          onAction={() => updateSearch("")}
          title="No matching flashcards"
        />
      )}
      {filteredCards.length > pageSize ? (
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      ) : null}
    </div>
  );
}

export default FlashcardsPage;
