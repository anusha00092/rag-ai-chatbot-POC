interface Message {
  role: "user" | "ai";
  content: string;
}

export function downloadConversation(messages: Message[]) {
  const md = messages
    .map((m) => `**${m.role === "user" ? "You" : "Velocee AI"}:**\n\n${m.content}`)
    .join("\n\n---\n\n");

  const blob = new Blob([md], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `velocee-chat-${new Date().toISOString().slice(0, 10)}.md`;
  a.click();
  URL.revokeObjectURL(url);
}
