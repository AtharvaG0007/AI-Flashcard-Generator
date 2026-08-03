import { X } from "lucide-react";
import { useToastStore } from "../../store/toast-store";
import { cn } from "../../utils/cn";
import { Button } from "./button";

const toneClass = {
  error: "border-destructive",
  info: "border-border",
  success: "border-accent",
};

export function ToastViewport() {
  const { dismiss, messages } = useToastStore();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
    >
      {messages.map((message) => (
        <div
          key={message.id}
          className={cn(
            "rounded-lg border bg-card p-4 text-card-foreground shadow-soft",
            toneClass[message.tone],
          )}
          role={message.tone === "error" ? "alert" : "status"}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium">{message.title}</p>
              {message.description ? (
                <p className="mt-1 text-sm text-muted-foreground">{message.description}</p>
              ) : null}
            </div>
            <Button
              aria-label="Dismiss notification"
              onClick={() => dismiss(message.id)}
              size="icon"
              variant="ghost"
            >
              <X className="h-4 w-4" aria-hidden />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
