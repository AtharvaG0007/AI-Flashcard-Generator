import { create } from "zustand";

export type ToastTone = "success" | "error" | "info";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

interface ToastState {
  messages: ToastMessage[];
  dismiss: (id: string) => void;
  notify: (message: Omit<ToastMessage, "id">) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  messages: [],
  dismiss: (id) =>
    set((state) => ({
      messages: state.messages.filter((message) => message.id !== id),
    })),
  notify: (message) =>
    set((state) => ({
      messages: [
        ...state.messages,
        { ...message, id: crypto.randomUUID() },
      ].slice(-4),
    })),
}));
