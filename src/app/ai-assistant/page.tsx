
"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  Send,
  ShoppingBasket,
  Sparkles,
  User,
  Loader2,
  Trash2,
  MessageCircle,
  Leaf,
} from "lucide-react";
import { toast } from "sonner";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
}

const suggestions = [
  "Suggest a healthy weekly grocery list.",
  "What groceries do I need for vegetable soup?",
  "Suggest affordable protein-rich foods.",
  "Recommend alternatives for unavailable products.",
];

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "assistant",
      content:
        "Hello! Welcome to GreenBasket AI Assistant! 🌿\n\nI'm here to help you with grocery shopping, weekly shopping lists, meal planning, product recommendations, and more.\n\nWhat would you like help with today?",
    },
  ]);

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  const sendMessage = async (customMessage?: string) => {
    const message = (customMessage ?? input).trim();

    if (!message || isLoading) return;

    const token = localStorage.getItem("greenbasket-token");

    if (!token) {
      toast.error("Please login to use the AI Assistant.");
      window.location.href = "/login";
      return;
    }

    const userMessage: ChatMessage = {
      id: Date.now(),
      role: "user",
      content: message,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "AI Assistant is temporarily unavailable."
        );
      }

      if (!data.answer) {
        throw new Error("No response received from AI Assistant.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: data.answer,
        },
      ]);
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      toast.error(errorMessage);

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content:
            "Sorry! I couldn't process your request right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: Date.now(),
        role: "assistant",
        content:
          "Hello again! 🌿 What grocery shopping question can I help you with?",
      },
    ]);

    setInput("");
    toast.success("Chat cleared successfully.");
  };

  return (
    <main className="min-h-screen bg-[#F5F8F3] px-3 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-green-700"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>

          <button
            onClick={clearChat}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:border-red-200 hover:text-red-600"
          >
            <Trash2 size={16} />
            Clear Chat
          </button>
        </div>

        {/* Chat Container */}
        <div className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-xl shadow-green-900/5">
          {/* Assistant Header */}
          <div className="bg-gradient-to-r from-[#174C35] to-[#236B45] px-5 py-6 text-white sm:px-8">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                <Bot size={32} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-extrabold sm:text-2xl">
                    GreenBasket AI
                  </h1>
                  <span className="rounded-full bg-lime-300/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-lime-200">
                    Smart Assistant
                  </span>
                </div>

                <p className="mt-1 text-sm text-green-100">
                  Your personal grocery shopping companion
                </p>

                <div className="mt-2 flex items-center gap-2 text-xs text-green-100/90">
                  <span className="h-2 w-2 rounded-full bg-lime-300" />
                  Ready to help you
                </div>
              </div>

              <Sparkles
                size={28}
                className="hidden text-lime-200 sm:block"
              />
            </div>
          </div>

          {/* Chat Messages */}
          <div className="h-[480px] space-y-6 overflow-y-auto bg-[#FCFDFC] p-4 sm:h-[540px] sm:p-7">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex items-start gap-3 ${
                  message.role === "user"
                    ? "flex-row-reverse"
                    : "flex-row"
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    message.role === "assistant"
                      ? "bg-green-100 text-green-800"
                      : "bg-[#174C35] text-white"
                  }`}
                >
                  {message.role === "assistant" ? (
                    <Bot size={19} />
                  ) : (
                    <User size={19} />
                  )}
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7 sm:max-w-[75%] ${
                    message.role === "assistant"
                      ? "rounded-tl-sm border border-green-100 bg-white text-gray-700 shadow-sm"
                      : "rounded-tr-sm bg-[#174C35] text-white"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">
                    {message.content}
                  </p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-100 text-green-800">
                  <Bot size={19} />
                </div>

                <div className="flex items-center gap-3 rounded-2xl rounded-tl-sm border border-green-100 bg-white px-4 py-4 shadow-sm">
                  <Loader2
                    size={18}
                    className="animate-spin text-green-700"
                  />
                  <span className="text-sm text-gray-500">
                    GreenBasket AI is thinking...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {messages.length === 1 && (
            <div className="border-t border-gray-100 bg-white px-4 py-5 sm:px-7">
              <div className="mb-3 flex items-center gap-2">
                <Sparkles size={17} className="text-green-700" />
                <h2 className="text-sm font-bold text-gray-800">
                  Try asking me
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => sendMessage(suggestion)}
                    disabled={isLoading}
                    className="rounded-xl border border-green-100 bg-green-50 px-3 py-2 text-left text-xs font-medium text-green-800 transition hover:border-green-300 hover:bg-green-100 disabled:opacity-50 sm:text-sm"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="border-t border-gray-100 bg-white p-4 sm:p-6">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage();
              }}
              className="flex items-end gap-2 sm:gap-3"
            >
              <div className="flex min-h-12 flex-1 items-center rounded-2xl border border-gray-200 bg-gray-50 px-3 transition focus-within:border-green-600 focus-within:bg-white focus-within:ring-4 focus-within:ring-green-100 sm:px-4">
                <MessageCircle
                  size={19}
                  className="mr-2 shrink-0 text-gray-400"
                />

                <textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" &&
                      !event.shiftKey
                    ) {
                      event.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Ask anything about groceries..."
                  rows={1}
                  maxLength={1000}
                  disabled={isLoading}
                  className="max-h-28 min-h-10 flex-1 resize-none bg-transparent py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400 disabled:opacity-60"
                />
              </div>

              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send message"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green-700 text-white shadow-lg shadow-green-700/20 transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isLoading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Send size={20} />
                )}
              </button>
            </form>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-400">
              <span className="flex items-center gap-1">
                <Leaf size={13} className="text-green-600" />
                Powered by Google Gemini
              </span>

              <span>{input.length}/1000 characters</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-gray-400">
          <ShoppingBasket size={15} />
          <p>
            GreenBasket AI can make mistakes. Always verify product
            availability and prices before ordering.
          </p>
        </div>
      </div>
    </main>
  );
}
