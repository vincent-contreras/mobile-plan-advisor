"use client";

import { useEffect, useRef } from "react";
import { Message } from "./message";
import { TypingIndicator, BotIcon } from "./icons";
import type { Message as MessageType } from "@/lib/types";

// Extended message type that includes tool invocations and sources
interface DisplayMessage extends MessageType {
  toolInvocations?: Array<{
    toolName: string;
    state: string;
    args?: Record<string, unknown>;
  }>;
  parts?: Array<{
    type: string;
    text?: string;
  }>;
  sources?: Array<{
    sourceType?: string;
    id?: string;
    url?: string;
    title?: string;
  }>;
}

interface ChatMessagesProps {
  messages: DisplayMessage[];
  isLoading?: boolean;
  status?: string;
}

/**
 * Scrollable container for chat messages.
 * Automatically scrolls to the bottom when new messages arrive.
 */
export function ChatMessages({ messages, isLoading, status }: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-semibold mb-2">
            Mobile Plan Advisor
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            I can help you find the right mobile plan for your trip or stay
            abroad. I&apos;ll ask about your destination, nationality, and needs
            to recommend plans you&apos;re actually eligible for.
          </p>
          <div className="mt-6 space-y-2 text-sm text-gray-500 dark:text-gray-500">
            <p>Try asking:</p>
            <ul className="space-y-1">
              <li>&quot;I need a SIM card for Japan&quot;</li>
              <li>&quot;What mobile plans can tourists get in Germany?&quot;</li>
              <li>&quot;I&apos;m moving to Spain, what are my options?&quot;</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {messages.map((message) => (
        <Message
          key={message.id}
          role={message.role}
          content={message.content}
          toolInvocations={message.toolInvocations}
          parts={message.parts}
          sources={message.sources}
        />
      ))}
      {isLoading && (
        <div className="flex gap-3 px-4 py-6 bg-gray-50 dark:bg-gray-900">
          <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-emerald-600 text-white">
            <BotIcon className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="font-medium text-sm mb-1">Plan Advisor</div>
            <div className="flex items-center gap-2 text-gray-500">
              <TypingIndicator className="text-emerald-600" />
              <span className="text-sm">
                {status === "searching" ? "Searching for plans..." : "Thinking..."}
              </span>
            </div>
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
