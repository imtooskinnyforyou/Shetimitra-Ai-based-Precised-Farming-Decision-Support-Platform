"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Search, Phone, Mail, MessageCircle, BookOpen, HelpCircle, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const faqs = [
  {
    category: "Getting Started",
    questions: [
      {
        q: "How do I use Pest Diagnosis?",
        a: "Go to the Pest Diagnosis page from the dashboard. Select your crop type, describe the symptoms you see (yellowing, spots, wilting etc.), and upload a clear photo of the affected plant. Our AI will analyze it and provide a diagnosis with treatment recommendations.",
      },
      {
        q: "How does Crop Suggestion work?",
        a: "Enter your location (city, state) and select your soil type. Our AI advisor will suggest the best crops for your conditions based on climate, soil compatibility, water requirements, and seasonal data.",
      },
      {
        q: "Is this app free to use?",
        a: "Yes, ShetiMitraAI is completely free for farmers. It is supported by government agricultural extension programs.",
      },
    ],
  },
  {
    category: "Features",
    questions: [
      {
        q: "How do I change the app language?",
        a: "Click the globe icon (🌐) in the top navigation bar. You can switch between English, Hindi (हिंदी), and Marathi (मराठी). The app will immediately update all text to your chosen language.",
      },
      {
        q: "What is the Crop Calendar for?",
        a: "The Crop Calendar shows you the ideal sowing and harvesting windows for each major crop throughout the year. The white line shows the current month. Green bars = sowing season, yellow bars = harvest season.",
      },
      {
        q: "How accurate are the Market Prices?",
        a: "Market prices shown are from major APMC mandis across India. In production, these are updated daily from the Agmarknet (data.gov.in) API. Prices may vary slightly from your local market.",
      },
      {
        q: "Can I save my diagnosis reports?",
        a: "Yes, all your pest diagnoses and AI reports are automatically saved and accessible from the 'My Reports' section in the navigation.",
      },
    ],
  },
  {
    category: "Technical Issues",
    questions: [
      {
        q: "The AI diagnosis is not working. What should I do?",
        a: "Make sure your internet connection is stable. The photo should be under 5MB and in JPG, PNG, or WEBP format. Try taking a clearer photo in good lighting, focused on the affected area. If the issue persists, contact our support team.",
      },
      {
        q: "The app is slow on my phone. How can I fix this?",
        a: "Try refreshing the page or clearing your browser cache. The app works best on Chrome or Firefox. If using mobile data, ensure you have at least 3G connectivity for AI features.",
      },
      {
        q: "I uploaded a photo but it shows an error.",
        a: "The maximum photo size is 5MB. Make sure you are uploading an image file (not a video). Supported formats: JPG, JPEG, PNG, WEBP. If your photo is too large, use a photo compressor app first.",
      },
    ],
  },
  {
    category: "Privacy & Data",
    questions: [
      {
        q: "Is my farm data secure?",
        a: "Yes. Your data is stored securely using Firebase (Google Cloud). We do not share your personal information with third parties. Crop photos uploaded for diagnosis are only processed temporarily and are not stored permanently.",
      },
      {
        q: "Who can see my reports?",
        a: "Only you can see your reports. Farm administrators in your district may see anonymized, aggregated data for program planning purposes.",
      },
    ],
  },
];

const helplines = [
  { name: "Kisan Call Center", number: "1800-180-1551", hours: "6AM–10PM, all days", icon: "📞" },
  { name: "PM-KISAN Helpline", number: "155261 / 011-24300606", hours: "9AM–5PM, Mon–Fri", icon: "🌾" },
  { name: "Soil Health Card", number: "1800-180-1551", hours: "24x7", icon: "🪴" },
  { name: "NABARD Helpline", number: "1800-22-3636", hours: "9AM–6PM, Mon–Sat", icon: "🏦" },
];

export default function HelpSupportPage() {
  const [search, setSearch] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const { toast } = useToast();

  const filteredFaqs = faqs.map((cat) => ({
    ...cat,
    questions: cat.questions.filter(
      (faq) =>
        faq.q.toLowerCase().includes(search.toLowerCase()) ||
        faq.a.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((cat) => cat.questions.length > 0);

  function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    toast({
      title: "Message Sent!",
      description: "Our support team will contact you within 24 hours.",
    });
    setContactName("");
    setContactPhone("");
    setContactMessage("");
  }

  return (
    <div className="container mx-auto max-w-5xl py-12 px-4">
      <div className="text-center space-y-2 mb-12">
        <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl font-headline">
          Help & Support
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Find answers to your questions or contact our support team.
        </p>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          { icon: BookOpen, label: "User Guide", desc: "How to use the app" },
          { icon: MessageCircle, label: "Chat Support", desc: "Talk to an expert" },
          { icon: Phone, label: "Call Helpline", desc: "1800-180-1551" },
          { icon: Mail, label: "Email Us", desc: "support@shetimitraai.in" },
        ].map((item) => (
          <Card key={item.label} className="bg-card hover:bg-card/80 cursor-pointer transition-colors">
            <CardContent className="p-4 flex flex-col items-center text-center gap-2">
              <item.icon className="h-6 w-6 text-primary" />
              <p className="font-semibold text-sm">{item.label}</p>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* FAQ section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search FAQs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          {filteredFaqs.length === 0 && (
            <div className="text-center py-10 text-muted-foreground">
              <HelpCircle className="mx-auto h-10 w-10 opacity-30 mb-3" />
              <p>No FAQs found for "{search}".</p>
            </div>
          )}

          {filteredFaqs.map((cat) => (
            <Card key={cat.category} className="bg-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-headline">{cat.category}</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <Accordion type="multiple">
                  {cat.questions.map((faq, i) => (
                    <AccordionItem key={i} value={`${cat.category}-${i}`}>
                      <AccordionTrigger className="text-sm text-left hover:no-underline">
                        {faq.q}
                      </AccordionTrigger>
                      <AccordionContent className="text-sm text-muted-foreground">
                        {faq.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Government Helplines */}
          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="text-base font-headline">Government Helplines</CardTitle>
              <CardDescription>Free helplines for Indian farmers.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {helplines.map((line) => (
                <div key={line.name} className="flex gap-3 p-3 rounded-lg border border-border hover:border-primary/40 transition-colors">
                  <span className="text-xl">{line.icon}</span>
                  <div>
                    <p className="text-sm font-semibold">{line.name}</p>
                    <p className="text-xs font-mono text-primary">{line.number}</p>
                    <p className="text-xs text-muted-foreground">{line.hours}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Contact form */}
          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="text-base font-headline">Contact Support</CardTitle>
              <CardDescription>We'll respond within 24 hours.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Your Name</label>
                  <Input
                    placeholder="Rajesh Kumar"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Phone Number</label>
                  <Input
                    placeholder="+91 98765 43210"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Your Issue</label>
                  <Textarea
                    placeholder="Describe your problem or question..."
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    required
                    rows={3}
                  />
                </div>
                <Button type="submit" className="w-full">Send Message</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
