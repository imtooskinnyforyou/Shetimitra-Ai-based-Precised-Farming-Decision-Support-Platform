"use client";

import { useState, useRef, useEffect } from "react";
import { consultExpertAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { LoaderCircle, Send, User, Bot, AlertTriangle, CheckCircle, Clock, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ConsultExpertOutput } from "@/ai/flows/consult-expert";

type ExpertType = "agronomist" | "soil_scientist" | "pest_control" | "market_advisor";

interface Message {
  role: "user" | "expert";
  message: string;
  timestamp: Date;
  meta?: ConsultExpertOutput;
}

const experts: { type: ExpertType; name: string; title: string; specialty: string; avatar: string }[] = [
  {
    type: "agronomist",
    name: "Dr. Suresh Patel",
    title: "Senior Agronomist",
    specialty: "Crop management, yield optimization, seed selection",
    avatar: "SP",
  },
  {
    type: "soil_scientist",
    name: "Dr. Meera Sharma",
    title: "Soil Scientist",
    specialty: "Soil health, nutrients, land preparation",
    avatar: "MS",
  },
  {
    type: "pest_control",
    name: "Dr. Rajan Kumar",
    title: "IPM Specialist",
    specialty: "Pest identification, organic & chemical control",
    avatar: "RK",
  },
  {
    type: "market_advisor",
    name: "Vikram Singh",
    title: "Market Advisor",
    specialty: "MSP prices, market access, selling strategies",
    avatar: "VS",
  },
];

const urgencyColors: Record<string, string> = {
  low: "text-green-400 border-green-400/40",
  medium: "text-yellow-400 border-yellow-400/40",
  high: "text-red-400 border-red-400/40",
};

const suggestedQuestions: Record<ExpertType, string[]> = {
  agronomist: [
    "What is the best time to sow wheat in North India?",
    "How can I increase my rice yield?",
    "Which seed variety should I use for drought conditions?",
  ],
  soil_scientist: [
    "How do I know if my soil lacks nitrogen?",
    "What is the best way to improve Black cotton soil?",
    "Should I get a soil health card and how?",
  ],
  pest_control: [
    "My wheat has rust spots. What should I do?",
    "How do I control stem borer in rice organically?",
    "What pesticide is safe for vegetables before harvest?",
  ],
  market_advisor: [
    "What is the current MSP for wheat?",
    "How can I sell my crop directly to buyers?",
    "Which government scheme helps with crop price?",
  ],
};

export default function ConsultExpertPage() {
  const [selectedExpert, setSelectedExpert] = useState<ExpertType | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [context, setContext] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const expert = experts.find((e) => e.type === selectedExpert);

  function handleSelectExpert(type: ExpertType) {
    setSelectedExpert(type);
    setMessages([]);
    setInput("");
  }

  async function handleSend(messageText?: string) {
    const text = messageText ?? input.trim();
    if (!text || !selectedExpert || isLoading) return;

    const userMessage: Message = { role: "user", message: text, timestamp: new Date() };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const history = messages.map((m) => ({ role: m.role, message: m.message }));
      const result = await consultExpertAction({
        question: text,
        expertType: selectedExpert,
        context: context || undefined,
        conversationHistory: history,
      });

      const expertMessage: Message = {
        role: "expert",
        message: result.response,
        timestamp: new Date(),
        meta: result,
      };
      setMessages((prev) => [...prev, expertMessage]);
    } catch (e: any) {
      const errMessage: Message = {
        role: "expert",
        message: "I'm sorry, I couldn't process your question right now. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errMessage]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="container mx-auto max-w-7xl py-12 px-4">
      <div className="text-center space-y-2 mb-10">
        <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl font-headline">
          Consult an Expert
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Get instant advice from AI-powered agricultural experts. Choose your specialist below.
        </p>
      </div>

      {/* Expert selection */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {experts.map((e) => (
          <Card
            key={e.type}
            onClick={() => handleSelectExpert(e.type)}
            className={cn(
              "bg-card cursor-pointer transition-all hover:shadow-lg hover:-translate-y-0.5",
              selectedExpert === e.type && "ring-2 ring-primary"
            )}
          >
            <CardContent className="p-4 flex flex-col items-center text-center gap-2">
              <div className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold",
                selectedExpert === e.type ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              )}>
                {e.avatar}
              </div>
              <div>
                <p className="font-semibold text-sm">{e.name}</p>
                <p className="text-xs text-muted-foreground">{e.title}</p>
              </div>
              <p className="text-xs text-muted-foreground hidden md:block">{e.specialty}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {!selectedExpert && (
        <Card className="bg-card text-center py-16">
          <CardContent>
            <Bot className="mx-auto h-16 w-16 text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground text-lg">Select an expert above to start your consultation.</p>
          </CardContent>
        </Card>
      )}

      {selectedExpert && expert && (
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="space-y-4">
            <Card className="bg-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Your Context <span className="text-muted-foreground font-normal">(optional)</span></CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="e.g., I grow wheat on 5 acres in Haryana, Alluvial soil..."
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  className="text-xs resize-none"
                  rows={3}
                />
              </CardContent>
            </Card>

            <Card className="bg-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Suggested Questions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {suggestedQuestions[selectedExpert].map((q) => (
                  <button
                    key={q}
                    onClick={() => handleSend(q)}
                    className="w-full text-left text-xs text-muted-foreground hover:text-foreground p-2 rounded border border-border hover:border-primary/50 transition-colors flex items-start gap-1"
                  >
                    <ChevronRight className="h-3 w-3 mt-0.5 shrink-0 text-primary" />
                    {q}
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Chat window */}
          <div className="lg:col-span-3">
            <Card className="bg-card flex flex-col" style={{ height: "600px" }}>
              <CardHeader className="pb-3 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                    {expert.avatar}
                  </div>
                  <div>
                    <CardTitle className="text-base">{expert.name}</CardTitle>
                    <CardDescription className="text-xs">{expert.title}</CardDescription>
                  </div>
                  <Badge variant="outline" className="ml-auto text-green-400 border-green-400/30 text-xs">Online</Badge>
                </div>
              </CardHeader>

              {/* Messages */}
              <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                    <Bot className="h-12 w-12 opacity-30 mb-3" />
                    <p className="text-sm">Ask {expert.name} any question about {expert.specialty.toLowerCase()}.</p>
                  </div>
                )}

                {messages.map((msg, i) => (
                  <div key={i} className={cn("flex gap-3", msg.role === "user" && "flex-row-reverse")}>
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0",
                      msg.role === "user" ? "bg-secondary text-secondary-foreground" : "bg-primary text-primary-foreground"
                    )}>
                      {msg.role === "user" ? <User className="h-4 w-4" /> : expert.avatar}
                    </div>
                    <div className={cn("max-w-[75%] space-y-2", msg.role === "user" && "items-end flex flex-col")}>
                      <div className={cn(
                        "p-3 rounded-xl text-sm",
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground rounded-tr-none"
                          : "bg-muted/60 text-foreground rounded-tl-none"
                      )}>
                        {msg.message}
                      </div>

                      {/* Expert meta info */}
                      {msg.role === "expert" && msg.meta && (
                        <div className="space-y-2 w-full">
                          {msg.meta.actionRequired && (
                            <div className="flex items-start gap-2 p-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-xs">
                              <CheckCircle className="h-3 w-3 text-yellow-400 mt-0.5 shrink-0" />
                              <span className="text-yellow-200">{msg.meta.actionRequired}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className={cn("text-xs", urgencyColors[msg.meta.urgency])}>
                              {msg.meta.urgency} urgency
                            </Badge>
                          </div>
                          {msg.meta.followUpQuestions?.length > 0 && (
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground">Follow-up questions:</p>
                              {msg.meta.followUpQuestions.map((q, qi) => (
                                <button
                                  key={qi}
                                  onClick={() => handleSend(q)}
                                  className="block text-xs text-primary hover:underline text-left"
                                >
                                  → {q}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      <span className="text-xs text-muted-foreground px-1">
                        {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-primary-foreground shrink-0">
                      {expert.avatar}
                    </div>
                    <div className="p-3 rounded-xl bg-muted/60 rounded-tl-none flex items-center gap-2">
                      <LoaderCircle className="h-4 w-4 animate-spin text-primary" />
                      <span className="text-sm text-muted-foreground">Thinking...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </CardContent>

              {/* Input */}
              <div className="p-4 border-t border-border flex gap-2">
                <Textarea
                  placeholder={`Ask ${expert.name} a question...`}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  rows={2}
                  className="resize-none flex-1"
                />
                <Button onClick={() => handleSend()} disabled={isLoading || !input.trim()} size="icon" className="h-full aspect-square">
                  {isLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
