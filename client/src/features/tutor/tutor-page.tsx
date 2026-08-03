import { Bot, FileText, MessageSquare, Plus, Send } from "lucide-react";
import { type FormEvent, type KeyboardEvent, useEffect, useMemo, useState } from "react";
import { PageHeader } from "../../components/shared/page-header";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Loader } from "../../components/ui/loader";
import { Textarea } from "../../components/ui/textarea";
import { cn } from "../../utils/cn";
import { getDeckCards, useDecks } from "../flashcards/use-decks";
import { askTutor, type TutorMode } from "./api";

type ChatRole = "assistant" | "user";

interface ChatMessage {
  content: string;
  id: string;
  role: ChatRole;
}

interface ChatThread {
  id: string;
  messages: ChatMessage[];
  title: string;
  updatedAt: string;
}

interface ChatState {
  activeThreadId: string;
  threads: ChatThread[];
}

const storageKey = "ai-flashcards:tutor-chats";

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function createThread(): ChatThread {
  return {
    id: createId("thread"),
    messages: [],
    title: "New chat",
    updatedAt: new Date().toISOString(),
  };
}

function readSavedThreads(): ChatThread[] {
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (!stored) return [];

    const parsed = JSON.parse(stored) as unknown;
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (thread): thread is ChatThread =>
        typeof thread === "object" &&
        thread !== null &&
        "id" in thread &&
        "messages" in thread &&
        "title" in thread &&
        Array.isArray(thread.messages),
    );
  } catch {
    return [];
  }
}

function createInitialState(): ChatState {
  const threads = readSavedThreads();
  const initialThread = threads[0] ?? createThread();

  return {
    activeThreadId: initialThread.id,
    threads: threads.length ? threads : [initialThread],
  };
}

function updateThread(
  state: ChatState,
  threadId: string,
  update: (thread: ChatThread) => ChatThread,
): ChatState {
  const threads = state.threads
    .map((thread) => (thread.id === threadId ? update(thread) : thread))
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));

  return { ...state, threads };
}

function TutorPage() {
  const { data: decks = [] } = useDecks();
  const cardCount = useMemo(() => getDeckCards(decks).length, [decks]);
  const [chatState, setChatState] = useState<ChatState>(createInitialState);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const activeThread = chatState.threads.find((thread) => thread.id === chatState.activeThreadId) ?? chatState.threads[0];

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(chatState.threads.slice(0, 12)));
  }, [chatState.threads]);

  function startNewChat() {
    const thread = createThread();
    setChatState((state) => ({
      activeThreadId: thread.id,
      threads: [thread, ...state.threads].slice(0, 12),
    }));
    setDraft("");
    setError(null);
  }

  function appendMessage(threadId: string, message: ChatMessage) {
    setChatState((state) =>
      updateThread(state, threadId, (thread) => ({
        ...thread,
        messages: [...thread.messages, message],
        title:
          thread.messages.length === 0 && message.role === "user"
            ? message.content.slice(0, 42)
            : thread.title,
        updatedAt: new Date().toISOString(),
      })),
    );
  }

  async function sendMessage(content: string, mode: TutorMode = "answer") {
    const message = content.trim();
    if (!message || isSending || !activeThread) return;

    const threadId = activeThread.id;
    appendMessage(threadId, { content: message, id: createId("user"), role: "user" });
    setDraft("");
    setError(null);
    setIsSending(true);

    try {
      const response = await askTutor(message, mode);
      appendMessage(threadId, { content: response.answer, id: createId("assistant"), role: "assistant" });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to reach the tutor.");
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(draft);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(draft);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <Button
            disabled={!cardCount || isSending}
            onClick={() => void sendMessage("Summarize my saved flashcards.", "summary")}
            variant="secondary"
          >
            <FileText className="h-4 w-4" aria-hidden />
            Summarize cards
          </Button>
        }
        description="Ask questions using the flashcards you have saved."
        title="AI tutor"
      />
      <div className="grid gap-4 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="border-b pb-4 lg:border-b-0 lg:border-r lg:pr-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold">Recent chats</p>
            <Button aria-label="Start new chat" onClick={startNewChat} size="icon" variant="ghost">
              <Plus className="h-4 w-4" aria-hidden />
            </Button>
          </div>
          <div className="flex gap-2 overflow-x-auto lg:grid lg:max-h-[34rem] lg:overflow-y-auto">
            {chatState.threads.map((thread) => (
              <button
                className={cn(
                  "min-w-40 truncate rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-secondary",
                  thread.id === activeThread?.id && "bg-secondary font-medium text-foreground",
                  thread.id !== activeThread?.id && "text-muted-foreground",
                )}
                key={thread.id}
                onClick={() => {
                  setChatState((state) => ({ ...state, activeThreadId: thread.id }));
                  setError(null);
                }}
                type="button"
              >
                {thread.title}
              </button>
            ))}
          </div>
        </aside>
        <Card className="min-h-[34rem]">
          <CardContent className="flex min-h-[34rem] flex-col p-0">
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              {activeThread?.messages.length ? (
                activeThread.messages.map((message) => (
                  <div
                    className={cn(
                      "flex gap-3",
                      message.role === "user" ? "justify-end" : "justify-start",
                    )}
                    key={message.id}
                  >
                    {message.role === "assistant" ? (
                      <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
                        <Bot className="h-4 w-4" aria-hidden />
                      </div>
                    ) : null}
                    <p
                      className={cn(
                        "max-w-[85%] whitespace-pre-wrap rounded-md px-4 py-3 text-sm leading-6",
                        message.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-foreground",
                      )}
                    >
                      {message.content}
                    </p>
                  </div>
                ))
              ) : (
                <div className="grid min-h-72 place-items-center text-center">
                  <div>
                    <MessageSquare className="mx-auto mb-3 h-7 w-7 text-muted-foreground" aria-hidden />
                    <p className="font-medium">Ask about your saved study material</p>
                  </div>
                </div>
              )}
              {isSending ? (
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Loader label="Thinking" />
                </div>
              ) : null}
            </div>
            <form className="border-t p-4" onSubmit={handleSubmit}>
              <Textarea
                aria-label="Message AI tutor"
                className="min-h-20 resize-none"
                disabled={isSending}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a question about your cards"
                value={draft}
              />
              <div className="mt-3 flex items-center justify-between gap-3">
                {error ? <p className="text-sm text-destructive">{error}</p> : <span />}
                <Button aria-label="Send message" disabled={!draft.trim() || isSending} size="icon" type="submit">
                  <Send className="h-4 w-4" aria-hidden />
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default TutorPage;
