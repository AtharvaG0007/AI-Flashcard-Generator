export type FlashcardType =
  | "qa"
  | "multiple_choice"
  | "true_false"
  | "fill_blank";

export type Difficulty = "easy" | "medium" | "hard";

export interface Flashcard {
  id: string;
  deckId: string;
  question: string;
  answer: string;
  type: FlashcardType;
  difficulty: Difficulty;
  tags: string[];
  topic: string;
  explanation?: string;
  mnemonic?: string;
  choices?: string[];
  createdAt: string;
}

export interface Deck {
  id: string;
  title: string;
  description: string;
  cards: Flashcard[];
  createdAt: string;
  updatedAt: string;
}

export interface GenerateFlashcardsRequest {
  sourceType: "text" | "pdf" | "image" | "website" | "youtube";
  content: string;
  cardCount: number;
  difficulty: Difficulty;
  cardTypes: FlashcardType[];
}

export interface GenerateFlashcardsResponse {
  deck: Deck;
  summary: string;
  topics: string[];
}
