"use client";

import { useState, useEffect, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import type { Conversation, Message, StoredData } from "@/lib/types";

const STORAGE_KEY = "mobile-plan-advisor-chat";

/**
 * Default storage structure for new users.
 */
function getDefaultData(): StoredData {
  return {
    conversations: [],
    activeConversationId: null,
  };
}

/**
 * Safely parse stored data from localStorage.
 * Returns default data if parsing fails or data is invalid.
 */
function parseStoredData(stored: string | null): StoredData {
  if (!stored) return getDefaultData();

  try {
    const parsed = JSON.parse(stored);
    // Validate structure
    if (
      typeof parsed === "object" &&
      Array.isArray(parsed.conversations)
    ) {
      // Rehydrate Date objects
      parsed.conversations = parsed.conversations.map((conv: Conversation) => ({
        ...conv,
        createdAt: new Date(conv.createdAt),
        updatedAt: new Date(conv.updatedAt),
        messages: conv.messages.map((msg: Message) => ({
          ...msg,
          createdAt: new Date(msg.createdAt),
        })),
      }));
      return parsed as StoredData;
    }
  } catch (e) {
    console.error("Failed to parse stored chat data:", e);
  }

  return getDefaultData();
}

/**
 * Custom hook for managing chat data in localStorage.
 *
 * WHY LOCALSTORAGE:
 * - No user accounts required
 * - No database needed
 * - Data persists across sessions
 * - Works offline
 * - Privacy-friendly (data never leaves the browser)
 *
 * LIMITATIONS:
 * - Data is per-browser (not synced across devices)
 * - Lost if user clears browser data
 * - Storage limit (~5-10MB depending on browser)
 */
export function useLocalStorage() {
  const [data, setData] = useState<StoredData>(getDefaultData);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load data from localStorage on mount (client-side only)
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    setData(parseStoredData(stored));
    setIsLoaded(true);
  }, []);

  // Persist data to localStorage whenever it changes
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [data, isLoaded]);

  /**
   * Get the currently active conversation.
   */
  const activeConversation = data.conversations.find(
    (c) => c.id === data.activeConversationId
  ) || null;

  /**
   * Create a new conversation and make it active.
   */
  const createConversation = useCallback((): Conversation => {
    const newConversation: Conversation = {
      id: uuidv4(),
      title: "New Chat",
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setData((prev) => ({
      conversations: [newConversation, ...prev.conversations],
      activeConversationId: newConversation.id,
    }));

    return newConversation;
  }, []);

  /**
   * Set the active conversation by ID.
   */
  const setActiveConversation = useCallback((id: string | null) => {
    setData((prev) => ({
      ...prev,
      activeConversationId: id,
    }));
  }, []);

  /**
   * Add a message to a conversation.
   * Updates the conversation title based on the first user message.
   */
  const addMessage = useCallback(
    (conversationId: string, message: Omit<Message, "id" | "createdAt">) => {
      const newMessage: Message = {
        ...message,
        id: uuidv4(),
        createdAt: new Date(),
      };

      setData((prev) => ({
        ...prev,
        conversations: prev.conversations.map((conv) => {
          if (conv.id !== conversationId) return conv;

          // Update title based on first user message
          let title = conv.title;
          if (conv.messages.length === 0 && message.role === "user") {
            title = message.content.slice(0, 50) + (message.content.length > 50 ? "..." : "");
          }

          return {
            ...conv,
            title,
            messages: [...conv.messages, newMessage],
            updatedAt: new Date(),
          };
        }),
      }));

      return newMessage;
    },
    []
  );

  /**
   * Update the content of an existing message (used for streaming).
   */
  const updateMessage = useCallback(
    (conversationId: string, messageId: string, content: string) => {
      setData((prev) => ({
        ...prev,
        conversations: prev.conversations.map((conv) => {
          if (conv.id !== conversationId) return conv;

          return {
            ...conv,
            messages: conv.messages.map((msg) =>
              msg.id === messageId ? { ...msg, content } : msg
            ),
            updatedAt: new Date(),
          };
        }),
      }));
    },
    []
  );

  /**
   * Delete a conversation by ID.
   */
  const deleteConversation = useCallback((id: string) => {
    setData((prev) => {
      const filtered = prev.conversations.filter((c) => c.id !== id);
      return {
        conversations: filtered,
        activeConversationId:
          prev.activeConversationId === id
            ? filtered[0]?.id || null
            : prev.activeConversationId,
      };
    });
  }, []);

  /**
   * Clear all data (conversations).
   */
  const clearAll = useCallback(() => {
    setData(getDefaultData());
  }, []);

  return {
    conversations: data.conversations,
    activeConversation,
    activeConversationId: data.activeConversationId,
    isLoaded,
    createConversation,
    setActiveConversation,
    addMessage,
    updateMessage,
    deleteConversation,
    clearAll,
  };
}
