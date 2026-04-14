"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { suggestCropsAction } from "./actions";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { LoaderCircle, CheckCircle, AlertTriangle, Lightbulb } from "lucide-react";
import type { SuggestCropsOutput } from "@/ai/flows/suggest-crop-based-on-location-and-soil";
import { useI18n } from "@/lib/i18n";

const soilTypes = ["Alluvial", "Black", "Red", "Laterite", "Sandy", "Clay", "Loamy"];

const formSchema = z.object({
  location: z.string().min(3, "Please enter a valid location."),
  soilType: z.string().min(1, "Please select a soil type."),
});

export default function SuggestCropPage() {
  const { t } = useI18n();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<SuggestCropsOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      location: "",
      soilType: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    setResult(null);
    setError(null);

    try {
      const response = await suggestCropsAction(values);

      if (response) {
        setResult(response);
      } else {
        throw new Error("Suggestion failed. The AI model did not return a response.");
      }

    } catch (e: any) {
      setError(e.message || "An unknown error occurred.");
      toast({
        variant: "destructive",
        title: t('suggestCrop.suggestionFailed'),
        description: e.message || t('suggestCrop.errorDescription'),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="container mx-auto max-w-5xl py-12 px-4">
      <div className="text-center space-y-2 mb-12">
        <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl font-headline">{t('suggestCrop.title')}</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          {t('suggestCrop.subtitle')}
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>{t('suggestCrop.cardTitle')}</CardTitle>
            <CardDescription>{t('suggestCrop.cardDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('suggestCrop.locationLabel')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('suggestCrop.locationPlaceholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="soilType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('suggestCrop.soilTypeLabel')}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t('suggestCrop.soilTypePlaceholder')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {soilTypes.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" disabled={isSubmitting} className="w-full">
                  {isSubmitting && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                  {isSubmitting ? t('suggestCrop.gettingSuggestions') : t('suggestCrop.getSuggestionsButton')}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="flex flex-col bg-card">
          <CardHeader>
            <CardTitle>{t('suggestCrop.suggestionsTitle')}</CardTitle>
            <CardDescription>{t('suggestCrop.suggestionsDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow flex items-center justify-center">
            {isSubmitting && (
              <div className="text-center text-muted-foreground">
                <LoaderCircle className="mx-auto h-12 w-12 animate-spin text-primary" />
                <p className="mt-4">{t('suggestCrop.loadingSuggestions')}</p>
              </div>
            )}
            {error && (
              <div className="text-center text-destructive">
                <AlertTriangle className="mx-auto h-12 w-12" />
                <p className="mt-4 font-semibold">{t('suggestCrop.error')}</p>
                <p className="text-sm">{error}</p>
              </div>
            )}
            {result && (
              <div className="space-y-6 text-left w-full">
                <div>
                  <h3 className="font-headline text-lg font-semibold flex items-center gap-2">
                    <CheckCircle className="text-primary" />
                    {t('suggestCrop.suggestedCrops')}
                  </h3>
                  <p className="text-muted-foreground">{result.suggestedCrops}</p>
                </div>
                <div>
                  <h3 className="font-headline text-lg font-semibold flex items-center gap-2">
                    <Lightbulb className="text-primary" />
                    {t('suggestCrop.reasoning')}
                  </h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">{result.reasoning}</p>
                </div>
              </div>
            )}
            {!isSubmitting && !error && !result && (
              <div className="text-center text-muted-foreground">
                <p>{t('suggestCrop.resultsPlaceholder')}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
