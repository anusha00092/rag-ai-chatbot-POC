import { Lightbulb, Code, PenLine, HelpCircle } from "lucide-react";

interface SuggestionChipsProps {
  onSelect: (text: string) => void;
}

const suggestions = [
  { icon: PenLine, label: "Write a poem", prompt: "Write me a creative poem about technology" },
  { icon: Code, label: "Help me code", prompt: "Help me write a React component" },
  { icon: Lightbulb, label: "Brainstorm ideas", prompt: "Brainstorm 5 startup ideas for AI" },
  { icon: HelpCircle, label: "Explain something", prompt: "Explain quantum computing simply" },
];

const SuggestionChips = ({ onSelect }: SuggestionChipsProps) => (
  <div className="grid grid-cols-2 gap-2.5 w-full max-w-md">
    {suggestions.map((s) => (
      <button
        key={s.label}
        onClick={() => onSelect(s.prompt)}
        className="glass flex items-center gap-2.5 rounded-xl px-4 py-3 text-left text-sm text-foreground transition-all hover:scale-[1.02] active:scale-[0.98] hover:shadow-md"
      >
        <s.icon className="h-4 w-4 text-primary flex-shrink-0" />
        <span>{s.label}</span>
      </button>
    ))}
  </div>
);

export default SuggestionChips;
