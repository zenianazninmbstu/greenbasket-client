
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
    <main className="min-h-[calc(100dvh-5rem)] w-full overflow-x-hidden bg-[#F5F8F3] px-3 py-4 sm:px-5 sm:py-7 md:px-6 md:py-8 lg:py-10">
      <div className="mx-auto w-full max-w-5xl">
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-6">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-green-700"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>

          <button
            onClick={clearChat}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-red-200 hover:text-red-600 sm:px-4 sm:text-sm"
          >
            <Trash2 size={15} />
            Clear Chat
          </button>
        </div>

        {/* Chat Container */}
        <div className="w-full overflow-hidden rounded-2xl border border-green-100 bg-white shadow-xl shadow-green-900/5 sm:rounded-3xl">
          {/* Assistant Header */}
          <div className="bg-gradient-to-r from-[#174C35] to-[#236B45] px-4 py-5 text-white sm:px-6 sm:py-6 md:px-8">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 sm:h-14 sm:w-14 sm:rounded-2xl">
                <Bot size={26} className="sm:hidden" />
                <Bot size={32} className="hidden sm:block" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg font-extrabold sm:text-2xl">
                    GreenBasket AI
                  </h1>

                  <span className="rounded-full bg-lime-300/20 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-lime-200 sm:px-2.5 sm:text-[10px]">
                    Smart Assistant
                  </span>
                </div>

                <p className="mt-1 text-xs leading-5 text-green-100 sm:text-sm">
                  Your personal grocery shopping companion
                </p>

                <div className="mt-2 flex items-center gap-2 text-[11px] text-green-100/90 sm:text-xs">
                  <span className="h-2 w-2 rounded-full bg-lime-300" />
                  Ready to help you
                </div>
              </div>

              <Sparkles
                size={26}
                className="hidden shrink-0 text-lime-200 sm:block"
              />
            </div>
          </div>

          {/* Chat Messages */}
          <div className="h-[55dvh] min-h-[320px] max-h-[560px] space-y-4 overflow-y-auto overscroll-contain bg-[#FCFDFC] p-3 sm:h-[540px] sm:space-y-6 sm:p-5 md:p-7">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex min-w-0 items-start gap-2 sm:gap-3 ${
                  message.role === "user"
                    ? "flex-row-reverse"
                    : "flex-row"
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 sm:rounded-xl ${
                    message.role === "assistant"
                      ? "bg-green-100 text-green-800"
                      : "bg-[#174C35] text-white"
                  }`}
                >
                  {message.role === "assistant" ? (
                    <Bot size={18} />
                  ) : (
                    <User size={18} />
                  )}
                </div>

                <div
                  className={`min-w-0 max-w-[calc(100%-2.5rem)] overflow-hidden rounded-2xl px-3 py-2.5 text-sm leading-6 sm:max-w-[75%] sm:px-4 sm:py-3 sm:leading-7 ${
                    message.role === "assistant"
                      ? "rounded-tl-sm border border-green-100 bg-white text-gray-700 shadow-sm"
                      : "rounded-tr-sm bg-[#174C35] text-white"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                    {message.content}
                  </p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start gap-2 sm:gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-800 sm:h-9 sm:w-9 sm:rounded-xl">
                  <Bot size={18} />
                </div>

                <div className="flex min-w-0 items-center gap-2 rounded-2xl rounded-tl-sm border border-green-100 bg-white px-3 py-3 shadow-sm sm:gap-3 sm:px-4">
                  <Loader2
                    size={17}
                    className="shrink-0 animate-spin text-green-700"
                  />
                  <span className="text-xs text-gray-500 sm:text-sm">
                    GreenBasket AI is thinking...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {messages.length === 1 && (
            <div className="border-t border-gray-100 bg-white px-3 py-4 sm:px-5 sm:py-5 md:px-7">
              <div className="mb-3 flex items-center gap-2">
                <Sparkles size={17} className="text-green-700" />
                <h2 className="text-sm font-bold text-gray-800">
                  Try asking me
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => sendMessage(suggestion)}
                    disabled={isLoading}
                    className="min-h-11 rounded-xl border border-green-100 bg-green-50 px-3 py-2.5 text-left text-xs font-medium leading-5 text-green-800 transition hover:border-green-300 hover:bg-green-100 disabled:opacity-50 sm:text-sm"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="border-t border-gray-100 bg-white p-3 sm:p-5 md:p-6">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage();
              }}
              className="flex min-w-0 items-end gap-2 sm:gap-3"
            >
              <div className="flex min-h-11 min-w-0 flex-1 items-center rounded-xl border border-gray-200 bg-gray-50 px-2.5 transition focus-within:border-green-600 focus-within:bg-white focus-within:ring-4 focus-within:ring-green-100 sm:min-h-12 sm:rounded-2xl sm:px-4">
                <MessageCircle
                  size={18}
                  className="mr-2 shrink-0 text-gray-400"
                />

                <textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Ask anything about groceries..."
                  rows={1}
                  maxLength={1000}
                  disabled={isLoading}
                  className="max-h-28 min-h-9 min-w-0 flex-1 resize-none bg-transparent py-2.5 text-sm text-gray-800 outline-none placeholder:text-gray-400 disabled:opacity-60 sm:min-h-10 sm:py-3"
                />
              </div>

              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send message"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-700 text-white shadow-lg shadow-green-700/20 transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-40 sm:h-12 sm:w-12 sm:rounded-2xl"
              >
                {isLoading ? (
                  <Loader2 size={19} className="animate-spin" />
                ) : (
                  <Send size={19} />
                )}
              </button>
            </form>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-gray-400 sm:text-[11px]">
              <span className="flex items-center gap-1">
                <Leaf size={13} className="text-green-600" />
                Powered by Google Gemini
              </span>

              <span>{input.length}/1000 characters</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mx-auto mt-4 flex max-w-2xl items-start justify-center gap-2 px-1 text-center text-[11px] leading-5 text-gray-400 sm:mt-5 sm:text-xs">
          <ShoppingBasket size={15} className="mt-0.5 shrink-0" />
          <p>
            GreenBasket AI can make mistakes. Always verify product
            availability and prices before ordering.
          </p>
        </div>
      </div>
    </main>
  );
}
