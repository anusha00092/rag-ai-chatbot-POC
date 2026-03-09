import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import CodeBlock from "./CodeBlock";

interface ChatMessageProps {
  content: string;
  role: "user" | "ai";
  index: number;
}

const ChatMessage = ({ content, role, index }: ChatMessageProps) => {
  const isUser = role === "user";

  return (
    <div
      className={`flex ${isUser ? "justify-end" : "justify-start"} animate-fade-in-up`}
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
          isUser
            ? "bg-chat-bubble-user text-chat-bubble-user-fg rounded-br-md"
            : "glass rounded-bl-md text-foreground"
        }`}
      >
        {isUser ? (
          content
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1 prose-headings:my-2 prose-ul:my-1 prose-ol:my-1 prose-li:my-0.5 prose-pre:my-0 prose-pre:p-0 prose-pre:bg-transparent">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || "");
                  const codeString = String(children).replace(/\n$/, "");
                  // If it has a language class or is multi-line, render as block
                  if (match || codeString.includes("\n")) {
                    return (
                      <CodeBlock language={match?.[1]}>
                        {codeString}
                      </CodeBlock>
                    );
                  }
                  // Inline code
                  return (
                    <code className="px-1.5 py-0.5 rounded bg-muted text-foreground text-sm font-mono" {...props}>
                      {children}
                    </code>
                  );
                },
                pre({ children }) {
                  // Let CodeBlock handle the wrapping
                  return <>{children}</>;
                },
              }}
            >
              {content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
