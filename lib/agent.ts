import { promises as fs } from "fs";
import path from "path";

/**
 * Loads the agent definition from the AGENT.md file.
 *
 * This function reads the agent's system instructions from the filesystem.
 * The content is prepended to every chat request as an invisible system message.
 *
 * NOTE: This function must only be called server-side (in API routes).
 * The agent definition is never exposed to the browser.
 *
 * The file is read at runtime in development, but in production (Vercel),
 * the file is bundled and available in the serverless function.
 */
export async function loadAgentDefinition(): Promise<string> {
  const agentPath = path.join(process.cwd(), "agents", "default", "AGENT.md");

  try {
    const content = await fs.readFile(agentPath, "utf-8");
    return content.trim();
  } catch (error) {
    console.error("Failed to load agent definition:", error);
    // Fallback to a basic system message if the file cannot be read
    return "You are a helpful assistant that recommends mobile plans for travelers and residents abroad.";
  }
}

/**
 * Cache for the agent definition to avoid reading the file on every request.
 * In serverless environments, this cache persists for the lifetime of the function instance.
 */
let cachedAgentDefinition: string | null = null;

export async function getAgentDefinition(): Promise<string> {
  if (cachedAgentDefinition === null) {
    cachedAgentDefinition = await loadAgentDefinition();
  }
  return cachedAgentDefinition;
}
