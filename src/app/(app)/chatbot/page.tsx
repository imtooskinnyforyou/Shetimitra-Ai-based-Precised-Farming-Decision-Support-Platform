"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { chatAdvisorAction } from "./actions";
import { governmentSchemes, chatLanguages } from "@/lib/farm-advisor-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Mic, Send, UploadCloud, Volume2, MessageCircle, Globe } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const formSchema = z.object({
  question: z.string().min(10, "Please ask a detailed question."),
  language: z.string().min(2),
  location: z.string().optional(),
  soilType: z.string().optional(),
  crop: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

type ChatMessage = {
  role: "user" | "assistant";
  message: string;
};

const soilTypes = ["Alluvial", "Black", "Red", "Laterite", "Sandy", "Clay", "Loamy"];

export default function ChatbotPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [photoDataUri, setPhotoDataUri] = useState<string | undefined>(undefined);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();
  const { t } = useI18n();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { question: "", language: "en", location: "", soilType: "", crop: "" },
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;
    recognitionRef.current.lang = "en-IN";
    recognitionRef.current.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      form.setValue("question", transcript);
      setListening(false);
    };
    recognitionRef.current.onend = () => setListening(false);
  }, [form]);

  function handleVoice() {
    const recognition = recognitionRef.current;
    if (!recognition) {
      toast({ variant: "destructive", title: "Voice not supported", description: "Speech recognition is not available in this browser." });
      return;
    }
    if (listening) {
      recognition.stop();
      return;
    }
    recognition.lang = getSpeechLang(form.getValues("language"));
    recognition.start();
    setListening(true);
  }

  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setImagePreview(dataUrl);
      setPhotoDataUri(dataUrl);
    };
    reader.readAsDataURL(file);
  }

  async function onSubmit(values: FormValues) {
    setIsSubmitting(true);
    const userMessage: ChatMessage = { role: "user", message: values.question };
    setMessages((prev) => [...prev, userMessage]);

    try {
      const response = await chatAdvisorAction({
        question: values.question,
        language: values.language,
        location: values.location || undefined,
        soilType: values.soilType || undefined,
        crop: values.crop || undefined,
        photoDataUri,
      });

      const assistantMessage: ChatMessage = {
        role: "assistant",
        message: `${response.answer}\n\n🌾 Crop Advice: ${response.cropRecommendations}\n\n💧 Irrigation: ${response.irrigationAlerts}\n\n🌱 Fertilizer: ${response.fertilizerAdvice}\n\n💰 Market Tips: ${response.marketSuggestions}\n\n🏛️ Government Schemes: ${response.governmentSchemes}\n\n➡️ Next Steps: ${response.followUp}`,
      };
      setMessages((prev) => [...prev, assistantMessage]);
      speakResponse(response.answer, values.language);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Chat failed", description: error?.message || "Unable to get advisory." });
    } finally {
      setIsSubmitting(false);
      form.reset({ ...values, question: "" });
    }
  }

  function speakResponse(text: string, language: string) {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getSpeechLang(language);
    window.speechSynthesis.speak(utterance);
  }

  function getSpeechLang(language: string) {
    return chatLanguages.find((item) => item.code === language)?.speechCode ?? 'en-IN';
  }

  return (
    <div className="container mx-auto max-w-6xl py-12 px-4">
      <div className="text-center space-y-3 mb-10">
        <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl font-headline">{t('chatbot.title')}</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          {t('chatbot.subtitle')}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><MessageCircle className="h-5 w-5 text-primary" /> {t('chatbot.cardTitle')}</CardTitle>
            <CardDescription>{t('chatbot.cardDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField control={form.control} name="language" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('chatbot.languageLabel')}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder={t('chatbot.languageLabel')} /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {chatLanguages.map((lang) => <SelectItem key={lang.code} value={lang.code}>{lang.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="location" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('chatbot.locationLabel')}</FormLabel>
                      <FormControl><Input placeholder={t('chatbot.locationPlaceholder')} {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <FormField control={form.control} name="soilType" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('chatbot.soilTypeLabel')}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder={t('chatbot.soilTypeLabel')} /></SelectTrigger></FormControl>
                        <SelectContent>
                          {soilTypes.map((type) => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="crop" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('chatbot.cropLabel')}</FormLabel>
                      <FormControl><Input placeholder={t('chatbot.cropLabel')} {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <div className="space-y-2">
                    <FormLabel>{t('chatbot.photoLabel')}</FormLabel>
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-4 py-3 text-sm text-muted-foreground hover:border-primary hover:text-foreground">
                      <UploadCloud className="h-4 w-4" />
                      <span>{t('chatbot.chooseImage')}</span>
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                    </label>
                    {imagePreview ? <img src={imagePreview} alt="Crop preview" className="mt-2 h-32 w-full rounded-lg object-cover" /> : null}
                  </div>
                </div>

                <FormField control={form.control} name="question" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('chatbot.questionLabel')}</FormLabel>
                    <FormControl>
                      <Textarea rows={5} placeholder={t('chatbot.questionPlaceholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={handleVoice} className="gap-2">
                      <Mic className="h-4 w-4" /> {listening ? t('chatbot.stopVoice') : t('chatbot.voiceButton')}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => speakResponse(form.getValues('question') || 'Please type your question first.', form.getValues('language'))} className="gap-2">
                      <Volume2 className="h-4 w-4" /> {t('chatbot.readQuestion')}
                    </Button>
                  </div>
                  <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto gap-2">
                    {isSubmitting ? t('chatbot.asking') : t('chatbot.askAdvisorButton')} <Send className="h-4 w-4" />
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5 text-primary" /> {t('chatbot.quickSupportTitle')}</CardTitle>
              <CardDescription>{t('chatbot.quickSupportDescription')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p><strong>Weather Alerts:</strong> The advisor uses current forecasts to suggest sowing and irrigation decisions.</p>
              <p><strong>Soil & Fertilizer:</strong> Get a personalized plan based on soil type, crop, and soil health data.</p>
              <p><strong>Pest & Disease:</strong> Upload crop photos to detect issues early and get treatment advice.</p>
              <p><strong>Market Prices:</strong> Use the Market Prices section for mandi rates and selling guidance.</p>
              <p><strong>Government Schemes:</strong> Get schemes like PM-Kisan, PMFBY, Soil Health Card, and eNAM tips.</p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader>
              <CardTitle>{t('chatbot.helpfulSchemes')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {governmentSchemes.map((scheme) => (
                <div key={scheme.name} className="space-y-1 rounded-lg border border-border p-3">
                  <p className="font-semibold">{scheme.name}</p>
                  <p className="text-sm text-muted-foreground">{scheme.description}</p>
                  <a href={scheme.url} target="_blank" rel="noreferrer" className="text-xs text-primary">{t('chatbot.visitOfficialSite')}</a>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        {messages.map((message, index) => (
          <Card key={index} className={message.role === 'user' ? 'bg-[#EFF6FF]' : 'bg-[#F7FDF4]'}>
            <CardContent>
              <div className="flex items-center gap-3 mb-2 text-sm text-muted-foreground">
                <span className="font-semibold capitalize">{message.role === 'user' ? t('chatbot.you') : t('chatbot.assistant')}</span>
                <span>{message.role === 'user' ? t('chatbot.youAsked') : t('chatbot.advisorReplied')}</span>
              </div>
              <p className="whitespace-pre-wrap text-sm">{message.message}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
