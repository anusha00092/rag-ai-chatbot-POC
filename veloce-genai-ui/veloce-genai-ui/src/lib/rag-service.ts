/**
 * RAG SSE Streaming Service
 * Connects to the FastAPI /rag/query/stream endpoint.
 *
 * ⚠️  Update RAG_API_BASE to your deployed API URL.
 */

const RAG_API_BASE = "http://0.0.0.0:8000"; // TODO: Replace with your deployed URL

export interface RAGStreamOptions {
  query: string;
  sessionId?: string;
  topK?: number;
  onToken: (token: string) => void;
  onDone: () => void;
  onError: (error: Error) => void;
  signal?: AbortSignal;
}

export async function streamRAGQuery({
  query,
  sessionId,
  topK,
  onToken,
  onDone,
  onError,
  signal,
}: RAGStreamOptions): Promise<void> {
  try {
    const response = await fetch(`${RAG_API_BASE}/api/v1/rag/query/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query,
        session_id: sessionId || null,
        top_k: topK || null,
      }),
      signal,
    });

    if (!response.ok) {
      throw new Error(`RAG API error: ${response.status} ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error("No response body stream available");
    }

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // Parse SSE lines
      const lines = buffer.split("\n");
      buffer = lines.pop() || ""; // keep incomplete line in buffer

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith(":")) continue; // skip comments/empty

        if (trimmed.startsWith("data: ")) {
          const data = trimmed.slice(6);
          if (data === "[DONE]") {
            onDone();
            return;
          }
          try {
            const parsed = JSON.parse(data);
            // Support both { token: "..." } and { content: "..." } and raw string
            const token = parsed.token ?? parsed.content ?? parsed.text ?? data;
            onToken(typeof token === "string" ? token : JSON.stringify(token));
          } catch {
            // If not JSON, treat the raw data as a token
            onToken(data);
          }
        }
      }
    }

    onDone();
  } catch (err: unknown) {
    if ((err as Error).name === "AbortError") return;
    onError(err instanceof Error ? err : new Error(String(err)));
  }
}

export function getRAGApiBase(): string {
  return RAG_API_BASE;
}
