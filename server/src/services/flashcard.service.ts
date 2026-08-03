import { getFirebaseDb } from "../config/firebase.js";
import { env } from "../config/env.js";
import type { Deck } from "../types/flashcard.js";

const localDecksByUser = new Map<string, Map<string, Deck>>();

function getLocalDecks(userId: string) {
  const existingDecks = localDecksByUser.get(userId);
  if (existingDecks) return existingDecks;

  const decks = new Map<string, Deck>();
  localDecksByUser.set(userId, decks);
  return decks;
}

export async function saveDeck(userId: string, deck: Deck) {
  const db = getFirebaseDb();
  if (!db) {
    if (env.isProduction) {
      throw new Error("Firestore is not configured on the server.");
    }

    getLocalDecks(userId).set(deck.id, deck);
    return deck;
  }

  await db.collection("users").doc(userId).collection("flashcards").doc(deck.id).set(deck);
  return deck;
}

export async function listDecks(userId: string) {
  const db = getFirebaseDb();
  if (!db) {
    if (env.isProduction) {
      throw new Error("Firestore is not configured on the server.");
    }

    return Array.from(getLocalDecks(userId).values())
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
      .slice(0, 50);
  }

  const snapshot = await db
    .collection("users")
    .doc(userId)
    .collection("flashcards")
    .orderBy("updatedAt", "desc")
    .limit(50)
    .get();

  return snapshot.docs.map((doc) => doc.data() as Deck);
}
