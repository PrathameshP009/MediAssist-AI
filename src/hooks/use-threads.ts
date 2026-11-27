import { useCallback, useEffect, useState } from "react";
import type { ChatThread } from "@/types";

/**
 * Local index of the user's conversations (thread_id, title, cached messages), kept per user
 * on this device. The backend still owns conversation memory via thread_id. Replace with
 * chatService.listThreads() once a history endpoint exists.
 */
export function useThreads(userId: string) {
  const key = `mediassist.threads.${userId}`;
  const [threads, setThreads] = useState<ChatThread[]>([]);

  useEffect(() => {
    try {
      setThreads(JSON.parse(localStorage.getItem(key) ?? "[]") as ChatThread[]);
    } catch {
      setThreads([]);
    }
  }, [key]);

  const save = useCallback(
    (fn: (prev: ChatThread[]) => ChatThread[]) =>
      setThreads((prev) => {
        const next = fn(prev).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        localStorage.setItem(key, JSON.stringify(next));
        return next;
      }),
    [key],
  );

  return { threads, save };
}
