/**
 * Zustand store for chat state management
 */
import { create } from 'zustand';
import { Message, ReflectionContent } from '../lib/api';

interface ChatState {
  messages: Message[];
  isLoading: boolean;
  isReflectionMode: boolean;
  currentReflection: ReflectionContent | null;
  error: string | null;

  // Actions
  addMessage: (message: Message) => void;
  setMessages: (messages: Message[]) => void;
  setLoading: (loading: boolean) => void;
  setReflectionMode: (active: boolean, reflection?: ReflectionContent | null) => void;
  setError: (error: string | null) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isLoading: false,
  isReflectionMode: false,
  currentReflection: null,
  error: null,

  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),

  setMessages: (messages) =>
    set({ messages }),

  setLoading: (loading) =>
    set({ isLoading: loading }),

  setReflectionMode: (active, reflection = null) =>
    set({
      isReflectionMode: active,
      currentReflection: reflection,
    }),

  setError: (error) =>
    set({ error }),

  clearMessages: () =>
    set({ messages: [] }),
}));
