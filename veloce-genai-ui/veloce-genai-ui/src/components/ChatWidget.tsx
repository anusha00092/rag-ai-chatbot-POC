import { useState, useRef, useEffect, useCallback } from "react";
import { MessageCircle, X, Send, Paperclip, Mic, Download, RotateCcw } from "lucide-react";
import VeloceeLogoIcon from "./VeloceeLogoIcon";
import ChatMessage from "./ChatMessage";
import TypingIndicator from "./TypingIndicator";
import { streamRAGQuery } from "@/lib/rag-service";
import { downloadConversation } from "@/lib/download-conversation";

interface Message {
  id: number;
  role: "user" | "ai";
  content: string;
}

const ChatWidget = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [value, setValue] = useState("");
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

  const handleSend = () => {
    const text = value.trim();
    if (!text || isTyping) return;
    const userMsg: Message = { id: ++idCounter.current, role: "user", content: text };
    const aiId = ++idCounter.current;
    setMessages((prev) => [...prev, userMsg]);
    setValue("");
    setIsTyping(true);

    setMessages((prev) => [...prev, { id: aiId, role: "ai", content: "" }]);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    streamRAGQuery({
      query: text,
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
              ? { ...m, content: "Sorry, something went wrong. Please try again." }
              : m
          )
        );
        setIsTyping(false);
      },
    });
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {/* Chat panel */}
      {open && (
        <div className="w-[360px] h-[500px] rounded-2xl shadow-2xl border border-border overflow-hidden flex flex-col bg-background animate-fade-in-up">
          {/* Widget header */}
          <div className="flex items-center justify-between px-4 py-3 bg-primary text-primary-foreground">
            <div className="flex items-center gap-2">
              <VeloceeLogoIcon className="w-6 h-6" animated />
              <span className="font-semibold text-sm tracking-tight">
                Velocee <span className="font-light">GenAi</span>
              </span>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <>
                  <button
                    onClick={() => {
                      abortRef.current?.abort();
                      setMessages([]);
                      setValue("");
                      setIsTyping(false);
                    }}
                    className="p-1 rounded-full hover:bg-primary-foreground/20 transition-colors"
                    aria-label="New chat"
                    title="New chat"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => downloadConversation(messages)}
                    className="p-1 rounded-full hover:bg-primary-foreground/20 transition-colors"
                    aria-label="Download conversation"
                    title="Download conversation"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </>
              )}
              <button
                onClick={() => setOpen(false)}
                className="p-1 rounded-full hover:bg-primary-foreground/20 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2 bg-muted/30">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                <VeloceeLogoIcon className="w-10 h-10 opacity-60" animated />
                <p className="text-sm text-muted-foreground">
                  Hi! How can I help you today?
                </p>
              </div>
            )}
            {messages.map((msg, i) => (
              <ChatMessage key={msg.id} content={msg.content} role={msg.role} index={i} />
            ))}
            {isTyping && <TypingIndicator />}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-border bg-background">
            <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2">
              <button className="p-1 text-muted-foreground hover:text-foreground transition-colors" aria-label="Attach">
                <Paperclip className="h-4 w-4" />
              </button>
              <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Type a message..."
                disabled={isTyping}
                className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
              />
              <button className="p-1 text-muted-foreground hover:text-foreground transition-colors" aria-label="Voice">
                <Mic className="h-4 w-4" />
              </button>
              <button
                onClick={handleSend}
                disabled={!value.trim() || isTyping}
                className="p-1.5 rounded-full bg-primary text-primary-foreground disabled:opacity-30 transition-all hover:scale-105 active:scale-95"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating trigger button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95 hover:shadow-xl"
        aria-label="Open chat"
      >
        {open ? (
          <X className="h-6 w-6" />
        ) : (
          <MessageCircle className="h-6 w-6" />
        )}
      </button>
    </div>
  );
};

export default ChatWidget;
