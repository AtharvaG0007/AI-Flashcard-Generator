import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Save, WandSparkles } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../../components/shared/page-header";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { useToastStore } from "../../store/toast-store";
import type { GenerateFlashcardsResponse, FlashcardType } from "../../types/flashcard";
import { decksQueryKey } from "../flashcards/use-decks";
import { saveDeck } from "../flashcards/api";
import { generateFlashcards } from "./api";
import { GeneratedDeckPreview } from "./components/generated-deck-preview";
import { SourceInput } from "./components/source-input";
import { generateSchema, type GenerateValues } from "./schema";

const cardTypeOptions: { label: string; value: FlashcardType }[] = [
  { label: "Question Answer", value: "qa" },
  { label: "Multiple Choice", value: "multiple_choice" },
  { label: "True False", value: "true_false" },
  { label: "Fill Blank", value: "fill_blank" },
];

function GeneratePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<GenerateFlashcardsResponse | null>(null);
  const [savedDeckId, setSavedDeckId] = useState<string | null>(null);
  const notify = useToastStore((state) => state.notify);
  const form = useForm<GenerateValues>({
    resolver: zodResolver(generateSchema),
    defaultValues: {
      cardCount: 12,
      cardTypes: ["qa", "multiple_choice"],
      content: "",
      difficulty: "medium",
      sourceType: "text",
    },
  });
  const sourceType = form.watch("sourceType");
  const content = form.watch("content");
  const selectedTypes = form.watch("cardTypes");
  const mutation = useMutation({
    mutationFn: (values: GenerateValues) => generateFlashcards(values, file),
    onError: (error) =>
      notify({
        title: "Generation failed",
        description: error instanceof Error ? error.message : "Try again shortly.",
        tone: "error",
      }),
    onSuccess: (data) => {
      setResult(data);
      setSavedDeckId(null);
      notify({ title: "Deck generated", tone: "success" });
    },
  });
  const saveMutation = useMutation({
    mutationFn: saveDeck,
    onError: (error) =>
      notify({
        title: "Save failed",
        description: error instanceof Error ? error.message : "Try again shortly.",
        tone: "error",
      }),
    onSuccess: async ({ deck }) => {
      setSavedDeckId(deck.id);
      await queryClient.invalidateQueries({ queryKey: decksQueryKey });
      notify({ title: "Deck saved", description: "Your cards are ready to study.", tone: "success" });
      navigate("/flashcards");
    },
  });

  function toggleCardType(type: FlashcardType) {
    const next = selectedTypes.includes(type)
      ? selectedTypes.filter((item) => item !== type)
      : [...selectedTypes, type];
    form.setValue("cardTypes", next, { shouldValidate: true });
  }

  function handleFileChange(nextFile: File | null) {
    setFile(nextFile);
    if (nextFile && !form.getValues("content")) {
      form.setValue("content", nextFile.name);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        description="Generate structured cards from notes, documents, images, webpages, or transcripts."
        title="Generate"
      />
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>Source</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-6" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
              <SourceInput
                content={content}
                file={file}
                onContentChange={(value) => form.setValue("content", value, { shouldValidate: true })}
                onFileChange={handleFileChange}
                onSourceTypeChange={(value) => {
                  form.setValue("sourceType", value);
                  setFile(null);
                }}
                sourceType={sourceType}
              />
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="cardCount">
                    Card count
                  </label>
                  <Input
                    id="cardCount"
                    min={4}
                    max={40}
                    type="number"
                    {...form.register("cardCount", { valueAsNumber: true })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="difficulty">
                    Difficulty
                  </label>
                  <select
                    className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    id="difficulty"
                    {...form.register("difficulty")}
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-sm font-medium">Card formats</p>
                <div className="flex flex-wrap gap-2">
                  {cardTypeOptions.map((option) => (
                    <button
                      className="rounded-md"
                      key={option.value}
                      onClick={() => toggleCardType(option.value)}
                      type="button"
                    >
                      <Badge variant={selectedTypes.includes(option.value) ? "success" : "outline"}>
                        {option.label}
                      </Badge>
                    </button>
                  ))}
                </div>
              </div>
              {form.formState.errors.content ? (
                <p className="text-sm text-destructive">{form.formState.errors.content.message}</p>
              ) : null}
              <div className="flex flex-wrap gap-2">
                <Button isLoading={mutation.isPending} type="submit">
                  <WandSparkles className="h-4 w-4" aria-hidden />
                  Generate
                </Button>
                <Button
                  disabled={!result || savedDeckId === result.deck.id}
                  isLoading={saveMutation.isPending}
                  onClick={() => {
                    if (result) saveMutation.mutate(result.deck);
                  }}
                  type="button"
                  variant="outline"
                >
                  <Save className="h-4 w-4" aria-hidden />
                  {result && savedDeckId === result.deck.id ? "Saved" : "Save deck"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
        <GeneratedDeckPreview result={result} />
      </div>
    </div>
  );
}

export default GeneratePage;
