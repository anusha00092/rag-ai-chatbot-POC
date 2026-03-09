import { Send, Paperclip, Mic, X, FileText, Image as ImageIcon } from "lucide-react";
import { useState, useRef, type FormEvent, type ChangeEvent } from "react";
import VeloceeLogoIcon from "./VeloceeLogoIcon";

interface Attachment {
  file: File;
  preview?: string;
  type: "image" | "document";
}

interface ChatInputProps {
  onSend: (message: string, attachments?: Attachment[]) => void;
  disabled?: boolean;
}

const ChatInput = ({ onSend, disabled }: ChatInputProps) => {
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isListening, setIsListening] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if ((!value.trim() && attachments.length === 0) || disabled) return;
    onSend(value.trim(), attachments.length > 0 ? attachments : undefined);
    setValue("");
    setAttachments([]);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newAttachments: Attachment[] = files.map((file) => {
      const isImage = file.type.startsWith("image/");
      return {
        file,
        preview: isImage ? URL.createObjectURL(file) : undefined,
        type: isImage ? "image" : "document",
      };
    });
    setAttachments((prev) => [...prev, ...newAttachments]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => {
      const removed = prev[index];
      if (removed.preview) URL.revokeObjectURL(removed.preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const toggleVoice = () => {
    setIsListening((prev) => !prev);
    // Voice feature placeholder — future implementation
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto px-4">
      {/* Attachment previews */}
      {attachments.length > 0 && (
        <div className="flex gap-2 mb-2 flex-wrap px-1">
          {attachments.map((att, i) => (
            <div
              key={i}
              className="relative glass rounded-lg overflow-hidden group"
            >
              {att.type === "image" && att.preview ? (
                <img
                  src={att.preview}
                  alt="attachment"
                  className="h-16 w-16 object-cover rounded-lg"
                />
              ) : (
                <div className="h-16 w-16 flex flex-col items-center justify-center gap-1 text-muted-foreground">
                  <FileText className="h-5 w-5" />
                  <span className="text-[9px] truncate max-w-[56px]">
                    {att.file.name.split(".").pop()?.toUpperCase()}
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={() => removeAttachment(i)}
                className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="glass-input rounded-2xl flex items-center gap-2 px-4 py-3 shadow-lg">
        <VeloceeLogoIcon className="w-6 h-6 flex-shrink-0" />

        {/* Attachment button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors disabled:opacity-30"
          aria-label="Attach file"
        >
          <Paperclip className="h-4 w-4" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,.pdf,.doc,.docx,.txt,.csv"
          onChange={handleFileChange}
          className="hidden"
        />

        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Ask Velocee anything..."
          disabled={disabled}
          className="flex-1 bg-transparent outline-none text-foreground placeholder:text-muted-foreground text-[15px]"
        />

        {/* Voice button */}
        <button
          type="button"
          onClick={toggleVoice}
          disabled={disabled}
          className={`p-1.5 rounded-full transition-colors disabled:opacity-30 ${
            isListening
              ? "text-primary bg-primary/15 animate-pulse"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
          }`}
          aria-label="Voice input"
        >
          <Mic className="h-4 w-4" />
        </button>

        {/* Send button */}
        <button
          type="submit"
          disabled={(!value.trim() && attachments.length === 0) || disabled}
          className="rounded-full p-2 bg-primary text-primary-foreground transition-all hover:scale-105 active:scale-95 disabled:opacity-30 disabled:hover:scale-100"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
      <p className="text-center text-xs text-muted-foreground mt-2.5">
        Some descriptions may create unexpected results.
      </p>
    </form>
  );
};

export default ChatInput;
