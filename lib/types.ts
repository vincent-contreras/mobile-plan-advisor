/**
 * Core types for the chat application.
 * All chat data is stored in browser localStorage.
 */

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: Date;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * The shape of data stored in localStorage.
 * Each conversation is stored with its full message history.
 */
export interface StoredData {
  conversations: Conversation[];
  activeConversationId: string | null;
}

/**
 * Message format sent to the API.
 * The API handles adding the system message from AGENT.md.
 */
export interface ChatRequest {
  messages: Array<{
    role: "user" | "assistant";
    content: string;
  }>;
}
