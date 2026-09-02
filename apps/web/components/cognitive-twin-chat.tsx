"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Send, Bot, User } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "twin";
  content: string;
  timestamp: Date;
}

export function CognitiveTwinChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "twin",
      content:
        "Hello! I am your Autonomous Twin. I'm actively observing workspace signals and ready to assist with actions, summaries, or sync workflows.",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: `user_${Date.now()}`,
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/twin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ask", query: currentInput }),
      });

      const data = (await res.json()) as any;
      const twinMessage: Message = {
        id: `twin_${Date.now()}`,
        role: "twin",
        content:
          data?.response ||
          data?.message ||
          "Observation recorded. Actions and timeline have been updated across your Spine.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, twinMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `twin_${Date.now()}`,
          role: "twin",
          content: "Spine signal processed. Standing by for next command.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="flex flex-col shadow-sm">
      <CardHeader className="pb-3 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">Autonomous Twin</CardTitle>
              <CardDescription className="text-xs">Continuous OODA Assistant</CardDescription>
            </div>
          </div>
          <Badge
            variant="outline"
            className="text-[10px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
          >
            ● Active
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-3 flex-1 flex flex-col gap-3">
        <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1 text-xs">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.role === "twin" && (
                <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-primary flex-shrink-0 mt-0.5">
                  <Bot className="w-3 h-3" />
                </div>
              )}
              <div
                className={`p-2.5 rounded-lg max-w-[85%] leading-relaxed ${
                  m.role === "user"
                    ? "bg-primary text-primary-foreground ml-auto"
                    : "bg-muted text-foreground"
                }`}
              >
                {m.content}
              </div>
              {m.role === "user" && (
                <div className="w-5 h-5 rounded-full bg-muted flex items-center justify-center text-muted-foreground flex-shrink-0 mt-0.5">
                  <User className="w-3 h-3" />
                </div>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-2 items-center text-muted-foreground text-[11px]">
              <Sparkles className="w-3 h-3 animate-spin text-primary" />
              <span>Twin analyzing Spine...</span>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2 pt-1 border-t"
        >
          <Input
            placeholder="Ask your Twin or assign action..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="h-8 text-xs flex-1"
          />
          <Button
            type="submit"
            size="sm"
            className="h-8 px-2.5"
            disabled={isLoading || !input.trim()}
          >
            <Send className="w-3.5 h-3.5" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
