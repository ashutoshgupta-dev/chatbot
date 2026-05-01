"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Bot, User, Trash2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  "Explain React hooks",
  "Write a Python script",
  "Help me debug code",
  "Explain Next.js 15",
];

const formatTime = (date) =>
  date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const TypingIndicator = () => (
  <div className="flex items-end gap-3">
    <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
      <Bot size={14} className="text-primary" />
    </div>
    <div className="message-ai rounded-2xl rounded-bl-sm px-4 py-3">
      <div className="flex gap-1 items-center h-5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-2 h-2 rounded-full bg-muted-foreground animate-pulse"
            style={{ animationDelay: `${i * 0.16}s` }}
          />
        ))}
      </div>
    </div>
  </div>
);

const MessageBubble = ({ message }) => {
  const isUser = message.role === "user";
  return (
    <div className={cn("flex items-end gap-3", isUser && "flex-row-reverse")}>
      <div
        className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-primary/20 border border-primary/30"
        )}
      >
        {isUser ? <User size={14} /> : <Bot size={14} className="text-primary" />}
      </div>

      <div
        className={cn(
          "max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isUser
            ? "message-user text-white rounded-br-sm"
            : "message-ai text-foreground rounded-bl-sm"
        )}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>
        <p className={cn("text-xs mt-1.5 opacity-50", isUser ? "text-right" : "text-left")}>
          {formatTime(message.timestamp)}
        </p>
      </div>
    </div>
  );
};

const EmptyState = ({ onSuggestion }) => (
  <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
    <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
      <Bot size={28} className="text-primary" />
    </div>
    <div>
      <h2 className="text-xl font-bold mb-1" style={{ fontFamily: "Syne, sans-serif" }}>
        How can I help you?
      </h2>
      <p className="text-muted-foreground text-sm max-w-sm">
        Ask me anything — I&apos;m here to help with coding, writing, analysis, and more.
      </p>
    </div>
    <div className="grid grid-cols-2 gap-2 mt-2 max-w-sm w-full">
      {SUGGESTIONS.map((s) => (
        <button
          key={s}
          onClick={() => onSuggestion(s)}
          className="text-xs text-left px-3 py-2 rounded-lg border border-border/50 bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
        >
          {s}
        </button>
      ))}
    </div>
  </div>
);

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMsg = {
      id: Date.now().toString(),
      role: "user",
      content: trimmed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const history = [...messages, userMsg].map(({ role, content }) => ({ role, content }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to get response");

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.reply,
          timestamp: new Date(),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: `Error: ${err?.message ?? "Something went wrong"}`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-screen chat-gradient">

      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border/50 backdrop-blur-sm bg-background/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
            <Sparkles size={18} className="text-primary" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight" style={{ fontFamily: "Syne, sans-serif" }}>
              AI Assistant
            </h1>
            <p className="text-xs text-muted-foreground">Powered by Gemini</p>
          </div>
        </div>

        {messages.length > 0 && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMessages([])}
            className="text-muted-foreground hover:text-foreground"
            title="Clear chat"
          >
            <Trash2 size={16} />
          </Button>
        )}
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.length === 0 ? (
          <EmptyState onSuggestion={setInput} />
        ) : (
          <div className="max-w-2xl mx-auto w-full space-y-4">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isLoading && <TypingIndicator />}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 pb-6 pt-2 border-t border-border/50 backdrop-blur-sm bg-background/30">
        <div className="max-w-2xl mx-auto">
          <div className="flex gap-2 items-end bg-secondary border border-border rounded-2xl p-2 focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20 transition-all">
            <Textarea
              ref={textareaRef}
              value={input}
              rows={1}
              disabled={isLoading}
              placeholder="Message AI Assistant... (Enter to send, Shift+Enter for new line)"
              className="flex-1 border-0 bg-transparent focus-visible:ring-0 min-h-[44px] max-h-32 text-sm resize-none py-2.5 px-2"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <Button
              onClick={sendMessage}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="rounded-xl h-10 w-10 flex-shrink-0 disabled:opacity-30"
            >
              <Send size={16} />
            </Button>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-2">
            AI can make mistakes. Please verify important information.
          </p>
        </div>
      </div>

    </div>
  );
};

export default ChatPage;
