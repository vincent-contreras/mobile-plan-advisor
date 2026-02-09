"use client";

import { useState, useCallback } from "react";
import { useChat } from "ai/react";
import { useLocalStorage } from "@/lib/hooks/use-local-storage";
import { Sidebar } from "./sidebar";
import { ChatMessages } from "./chat-messages";
import { ChatInput } from "./chat-input";
import { MenuIcon } from "./icons";

/**
 * Main chat component that orchestrates the entire chat experience.
 *
 * ARCHITECTURE:
 * - UI state (sidebar open/closed) is managed with React state
 * - Conversation data is persisted in localStorage via useLocalStorage hook
 * - Chat streaming is handled by the AI SDK's useChat hook
 * - All OpenAI API calls happen server-side via /api/chat
 *
 * DATA FLOW:
 * 1. User types a message and submits
 * 2. Message is added to localStorage (for persistence)
 * 3. Message is sent to /api/chat (server-side)
 * 4. Server loads AGENT.md and prepends it as system message
 * 5. Server streams response from OpenAI
 * 6. Response is displayed in real-time and saved to localStorage
 */
export function Chat() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const {
    conversations,
    activeConversation,
    activeConversationId,
    isLoaded,
    createConversation,
    setActiveConversation,
    addMessage,
    deleteConversation,
  } = useLocalStorage();

  // Convert stored messages to format expected by useChat
  const initialMessages = activeConversation?.messages.map((m) => ({
    id: m.id,
    role: m.role,
    content: m.content,
  })) || [];

  // AI SDK hook for streaming chat
  const {
    messages: streamMessages,
    isLoading,
    status,
    append,
    setMessages,
  } = useChat({
    api: "/api/chat",
    initialMessages,
    id: activeConversationId || undefined,
    onFinish: (message) => {
      // Save the final assistant message to localStorage
      if (activeConversationId) {
        addMessage(activeConversationId, {
          role: "assistant",
          content: message.content,
        });
      }
    },
  });

  // Reset chat state when switching conversations
  const handleSelectConversation = useCallback(
    (id: string) => {
      setActiveConversation(id);
      const conversation = conversations.find((c) => c.id === id);
      if (conversation) {
        setMessages(
          conversation.messages.map((m) => ({
            id: m.id,
            role: m.role,
            content: m.content,
          }))
        );
      }
      setSidebarOpen(false);
    },
    [conversations, setActiveConversation, setMessages]
  );

  // Create new conversation
  const handleNewChat = useCallback(() => {
    createConversation();
    setMessages([]);
    setSidebarOpen(false);
  }, [createConversation, setMessages]);

  // Handle message submission
  const handleSubmit = useCallback(
    async (content: string) => {
      // Create a new conversation if none exists
      let convId = activeConversationId;
      if (!convId) {
        const newConv = createConversation();
        convId = newConv.id;
      }

      // Add user message to localStorage
      addMessage(convId, { role: "user", content });

      // Send to AI (this triggers streaming)
      await append({ role: "user", content });
    },
    [activeConversationId, createConversation, addMessage, append]
  );

  // Use streamed messages if available, otherwise use stored messages
  // Include toolInvocations, parts, and sources for displaying what the AI is doing
  const displayMessages =
    streamMessages.length > 0
      ? streamMessages.map((m) => {
          // Cast to access extended message properties from AI SDK
          const extendedMessage = m as unknown as {
            toolInvocations?: Array<{ toolName: string; state: string; args?: Record<string, unknown> }>;
            parts?: Array<{ type: string; text?: string }>;
            sources?: Array<{ sourceType?: string; id?: string; url?: string; title?: string }>;
          };
          return {
            id: m.id,
            role: m.role as "user" | "assistant",
            content: m.content,
            createdAt: new Date(),
            // Pass tool invocations to show web search activity
            toolInvocations: extendedMessage.toolInvocations,
            parts: extendedMessage.parts,
            sources: extendedMessage.sources,
          };
        })
      : activeConversation?.messages || [];

  // Show loading state until localStorage is ready
  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-pulse text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      {/* Sidebar with conversation history */}
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onNewChat={handleNewChat}
        onSelectConversation={handleSelectConversation}
        onDeleteConversation={deleteConversation}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-gray-800">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 lg:hidden"
          >
            <MenuIcon className="w-5 h-5" />
          </button>
          <h1 className="font-semibold">Mobile Plan Advisor</h1>
        </header>

        {/* Messages */}
        <ChatMessages messages={displayMessages} isLoading={isLoading} status={status} />

        {/* Input */}
        <ChatInput onSubmit={handleSubmit} isLoading={isLoading} />
      </div>
    </div>
  );
}
