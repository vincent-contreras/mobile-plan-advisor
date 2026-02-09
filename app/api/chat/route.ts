import { openai } from "@ai-sdk/openai";
import { streamText } from "ai";
import { getAgentDefinition } from "@/lib/agent";

/**
 * Maximum duration for streaming responses (in seconds).
 * Vercel Hobby plan supports up to 60 seconds for serverless functions.
 * Increased to 60s to allow for web searches.
 */
export const maxDuration = 60;

/**
 * POST /api/chat
 *
 * Handles chat requests by:
 * 1. Loading the agent definition from AGENT.md (server-side only)
 * 2. Prepending it as a system message (invisible to the user)
 * 3. Streaming the response from OpenAI
 *
 * HOW OPENAI CALLS ARE STRUCTURED:
 * - The agent definition (AGENT.md) is loaded once and cached
 * - It's prepended to every request as the first system message
 * - User messages are passed through from the client
 * - Responses are streamed back to minimize latency
 *
 * SECURITY:
 * - OpenAI API key is read from environment variables (never exposed to browser)
 * - Agent definition is loaded server-side (never exposed to browser)
 */
export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    // Validate request
    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: "Invalid request: messages array required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Load the agent definition (cached after first load)
    // This is the content from agents/default/AGENT.md
    const agentDefinition = await getAgentDefinition();

    // Get the model from environment variable or use default
    // Default: gpt-4o (Vercel AI Chatbot template default)
    const modelId = process.env.OPENAI_MODEL || "gpt-4o";

    // Stream the response from OpenAI using the Responses API
    // This enables web search and other built-in tools
    const result = streamText({
      model: openai.responses(modelId),
      system: agentDefinition, // <-- AGENT.MD INJECTED HERE
      messages,
      // Enable web search tool for grounding responses with real-time data
      tools: {
        web_search_preview: openai.tools.webSearchPreview({
          searchContextSize: "medium",
        }),
      },
      // Allow the model to decide when to use web search
      toolChoice: "auto",
    });

    // Return the streaming response with sources and tool call information
    return result.toDataStreamResponse({
      sendSources: true,
    });
  } catch (error) {
    console.error("Chat API error:", error);

    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes("API key")) {
        return new Response(
          JSON.stringify({ error: "OpenAI API key not configured" }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    return new Response(
      JSON.stringify({ error: "An error occurred processing your request" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
