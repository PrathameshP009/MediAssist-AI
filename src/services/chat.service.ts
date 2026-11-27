import { api, endpoint } from "./api";
import { ENDPOINTS } from "./endpoints";
import type { AgentChatRequest, AgentChatResult, ChatThread } from "@/types";

/** Reads the reply text from the backend response without assuming one field name. */
function pickReply(data: unknown): string {
  if (typeof data === "string") return data;
  const d = (data ?? {}) as Record<string, unknown>;
  for (const k of ["response", "reply", "answer", "message", "output", "content", "result"]) {
    const v = d[k];
    if (typeof v === "string" && v.trim()) return v;
  }
  return "";
}

export const chatService = {
  /** POST /agent-chat — existing contract; agent routing happens on the backend. */
  async send(req: AgentChatRequest, signal?: AbortSignal): Promise<AgentChatResult> {
    const { data } = await api.post(endpoint(ENDPOINTS.chat.send, "AI chat"), req, signal ? { signal } : {});
    const d = (data ?? {}) as Record<string, unknown>;
    const agent = d["agent"] ?? d["agent_type"] ?? d["agent_name"];
    const result: AgentChatResult = {
      reply: pickReply(data) || "The assistant returned an empty response.",
      thread_id: String(d["thread_id"] ?? req.thread_id ?? ""),
    };
    if (typeof agent === "string") result.agent = agent;
    return result;
  },
  async listThreads(): Promise<ChatThread[]> {
    const { data } = await api.get(endpoint(ENDPOINTS.chat.threads, "Conversation history"));
    return data;
  },
  async deleteThread(id: string) {
    await api.delete(endpoint(ENDPOINTS.chat.deleteThread, "Delete conversation", { id }));
  },
  async feedback(messageId: string, threadId: string, value: "up" | "down") {
    await api.post(endpoint(ENDPOINTS.chat.feedback, "Response feedback"), { message_id: messageId, thread_id: threadId, value });
  },
};
