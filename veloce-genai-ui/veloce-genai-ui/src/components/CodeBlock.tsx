import { Download, Copy, Check } from "lucide-react";
import { useState } from "react";

interface CodeBlockProps {
  language?: string;
  children: string;
}

const CodeBlock = ({ language, children }: CodeBlockProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const ext = language || "txt";
    const blob = new Blob([children], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `code.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative group rounded-xl overflow-hidden my-3 border border-border">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-muted/60 text-xs text-muted-foreground">
        <span className="font-mono">{language || "code"}</span>
        <div className="flex items-center gap-1">
          <button
            onClick={handleCopy}
            className="p-1 rounded hover:bg-muted transition-colors"
            aria-label="Copy code"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
          <button
            onClick={handleDownload}
            className="p-1 rounded hover:bg-muted transition-colors"
            aria-label="Download code"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      {/* Code */}
      <pre className="overflow-x-auto p-4 text-sm leading-relaxed bg-muted/30">
        <code className="font-mono text-foreground">{children}</code>
      </pre>
    </div>
  );
};

export default CodeBlock;
