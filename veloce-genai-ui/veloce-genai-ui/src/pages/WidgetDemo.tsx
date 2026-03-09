import ChatWidget from "@/components/ChatWidget";
import ThemeToggle from "@/components/ThemeToggle";

const WidgetDemo = () => (
  <div className="min-h-screen bg-background text-foreground">
    {/* Simulated website content */}
    <header className="flex items-center justify-between px-8 py-5 border-b border-border">
      <h1 className="text-xl font-semibold tracking-tight">Your Website</h1>
      <ThemeToggle />
    </header>

    <main className="max-w-3xl mx-auto px-8 py-16 space-y-8">
      <h2 className="text-3xl font-bold tracking-tight">
        Embed Velocee GenAi on any website
      </h2>
      <p className="text-muted-foreground leading-relaxed">
        This page demonstrates the compact floating chat widget. Click the chat
        bubble in the bottom-right corner to open the assistant. This widget can
        be dropped into any website with a single component import.
      </p>
      <div className="glass rounded-xl p-6 space-y-3">
        <h3 className="font-semibold text-lg">Quick Integration</h3>
        <pre className="text-sm bg-muted rounded-lg p-4 overflow-x-auto text-muted-foreground">
{`import ChatWidget from "./components/ChatWidget";

// Add anywhere in your app
<ChatWidget />`}
        </pre>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {["Compact & lightweight", "Dark & light themes", "Attachment support", "Voice-ready"].map(
          (feature) => (
            <div key={feature} className="glass rounded-xl p-4 text-sm text-foreground">
              ✓ {feature}
            </div>
          )
        )}
      </div>
    </main>

    {/* The widget */}
    <ChatWidget />
  </div>
);

export default WidgetDemo;
