import { useRef, useEffect, useState, useCallback } from "react";
import { Download, RotateCcw } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import VeloceeLogoIcon from "@/components/VeloceeLogoIcon";
import ChatMessage from "@/components/ChatMessage";
import ChatInput from "@/components/ChatInput";
import TypingIndicator from "@/components/TypingIndicator";
import SuggestionChips from "@/components/SuggestionChips";
import { streamRAGQuery } from "@/lib/rag-service";
import { downloadConversation } from "@/lib/download-conversation";

interface Message {
  id: number;
  role: "user" | "ai";
  content: string;
}

const Index = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const idCounter = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const scrollToBottom = useCallback(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  const handleSend = (content: string) => {
    if (!content) return;
    const userMsg: Message = { id: ++idCounter.current, role: "user", content };
    const aiId = ++idCounter.current;
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    // Create a placeholder AI message
    setMessages((prev) => [...prev, { id: aiId, role: "ai", content: "" }]);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    streamRAGQuery({
      query: content,
      signal: controller.signal,
      onToken: (token) => {
        setMessages((prev) =>
          prev.map((m) => (m.id === aiId ? { ...m, content: m.content + token } : m))
        );
      },
      onDone: () => setIsTyping(false),
      onError: (err) => {
        console.error("RAG error:", err);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiId
              ? { ...m, content: "Sorry, I encountered an error. Please try again." }
              : m
          )
        );
        setIsTyping(false);
      },
    });
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="h-screen flex flex-col chat-gradient-bg transition-colors duration-300">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-2.5">
          <VeloceeLogoIcon className="w-7 h-7" />
          <span className="text-lg font-semibold tracking-tight text-foreground">
            Velocee <span className="font-light">GenAi</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          {!isEmpty && (
            <>
              <button
                onClick={() => {
                  abortRef.current?.abort();
                  setMessages([]);
                  setIsTyping(false);
                }}
                className="p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                aria-label="New chat"
                title="New chat"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                onClick={() => downloadConversation(messages)}
                className="p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                aria-label="Download conversation"
                title="Download conversation"
              >
                <Download className="h-4 w-4" />
              </button>
            </>
          )}
          <ThemeToggle />
        </div>
      </header>

      {/* Messages area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center h-full gap-5 animate-fade-in-up">
            <VeloceeLogoIcon className="w-16 h-16 opacity-80" animated />
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">
              Hello, how can I help?
            </h1>
            <p className="text-muted-foreground text-sm max-w-xs text-center">
              Ask me anything — I'm here to assist with ideas, answers, and creative solutions.
            </p>
            <SuggestionChips onSelect={handleSend} />
          </div>
        ) : (
          <div className="max-w-2xl mx-auto py-4 space-y-3">
            {messages.map((msg, i) => (
              <ChatMessage key={msg.id} content={msg.content} role={msg.role} index={i} />
            ))}
            {isTyping && <TypingIndicator />}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="pb-6 pt-2">
        <ChatInput onSend={handleSend} disabled={isTyping} />
      </div>
    </div>
  );
};

export default Index;
