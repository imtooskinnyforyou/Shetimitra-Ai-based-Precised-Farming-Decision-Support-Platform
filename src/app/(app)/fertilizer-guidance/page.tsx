"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { recommendFertilizerAction } from "./actions";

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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { LoaderCircle, Leaf, IndianRupee, Clock, AlertCircle, Beaker, ListChecks } from "lucide-react";
import type { RecommendFertilizerOutput } from "@/ai/flows/recommend-fertilizer";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/lib/i18n";

const soilTypes = ["Alluvial", "Black", "Red", "Laterite", "Sandy", "Clay", "Loamy"];
const cropOptions = ["Wheat", "Rice", "Maize", "Sugarcane", "Cotton", "Soybean", "Groundnut", "Pulses", "Vegetables", "Fruits"];
const growthStages = ["Seedling (0-2 weeks)", "Vegetative (2-6 weeks)", "Tillering / Branching", "Flowering", "Fruiting / Grain filling", "Maturity / Pre-harvest"];

const formSchema = z.object({
  crop: z.string().min(1, "Please select a crop."),
  soilType: z.string().min(1, "Please select a soil type."),
  growthStage: z.string().min(1, "Please select growth stage."),
  landArea: z.coerce.number().min(0.1, "Land area must be at least 0.1 acres."),
  lastFertilizerUsed: z.string().optional(),
  symptoms: z.string().optional(),
});

export default function FertilizerGuidancePage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<RecommendFertilizerOutput | null>(null);
  const { toast } = useToast();
  const { t } = useI18n();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      crop: "",
      soilType: "",
      growthStage: "",
      landArea: 1,
      lastFertilizerUsed: "",
      symptoms: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    setResult(null);
    try {
      const response = await recommendFertilizerAction({
        crop: values.crop,
        soilType: values.soilType,
        growthStage: values.growthStage,
        landArea: values.landArea,
        lastFertilizerUsed: values.lastFertilizerUsed || undefined,
        symptoms: values.symptoms || undefined,
      });
      setResult(response);
    } catch (e: any) {
      toast({
        variant: "destructive",
        title: t('fertilizerGuidance.recommendationFailed'),
        description: e.message || t('fertilizerGuidance.errorDescription'),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="container mx-auto max-w-5xl py-12 px-4">
      <div className="text-center space-y-2 mb-12">
        <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl font-headline">
          {t('fertilizerGuidance.title')}
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          {t('fertilizerGuidance.subtitle')}
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Leaf className="h-5 w-5 text-primary" /> {t('fertilizerGuidance.cardTitle')}
            </CardTitle>
            <CardDescription>{t('fertilizerGuidance.cardDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="crop" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('fertilizerGuidance.cropLabel')}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder={t('fertilizerGuidance.cropPlaceholder')} /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {cropOptions.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="soilType" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('fertilizerGuidance.soilTypeLabel')}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder={t('fertilizerGuidance.soilTypePlaceholder')} /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {soilTypes.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <FormField control={form.control} name="growthStage" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('fertilizerGuidance.growthStageLabel')}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder={t('fertilizerGuidance.growthStagePlaceholder')} /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {growthStages.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="landArea" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('fertilizerGuidance.landAreaLabel')}</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" min="0.1" placeholder="e.g., 2.5" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="lastFertilizerUsed" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('fertilizerGuidance.lastFertilizerLabel')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('fertilizerGuidance.lastFertilizerPlaceholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="symptoms" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('fertilizerGuidance.symptomsLabel')}</FormLabel>
                    <FormControl>
                      <Textarea placeholder={t('fertilizerGuidance.symptomsPlaceholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <Button type="submit" disabled={isSubmitting} className="w-full">
                  {isSubmitting && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                  {isSubmitting ? t('fertilizerGuidance.gettingRecommendations') : t('fertilizerGuidance.getRecommendationsButton')}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="flex flex-col bg-card">
          <CardHeader>
            <CardTitle>{t('fertilizerGuidance.recommendationsTitle')}</CardTitle>
            <CardDescription>{t('fertilizerGuidance.recommendationsDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            {isSubmitting && (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <LoaderCircle className="mx-auto h-12 w-12 animate-spin text-primary" />
                <p className="mt-4">{t('fertilizerGuidance.loadingRecommendations')}</p>
              </div>
            )}
            {!isSubmitting && !result && (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <Beaker className="mx-auto h-12 w-12 opacity-30" />
                <p className="mt-4">{t('fertilizerGuidance.resultsPlaceholder')}</p>
              </div>
            )}
            {result && (
              <div className="space-y-5">
                <div className="p-4 rounded-lg border border-primary/30 bg-primary/5">
                  <h3 className="font-semibold flex items-center gap-2 mb-2 text-primary">
                    <ListChecks className="h-4 w-4" /> {t('fertilizerGuidance.primaryRecommendation')}
                  </h3>
                  <p className="text-sm text-foreground">{result.primaryRecommendation}</p>
                </div>

                <div className="p-4 rounded-lg border border-border bg-card/50">
                  <h3 className="font-semibold flex items-center gap-2 mb-2">
                    <Clock className="h-4 w-4 text-yellow-400" /> {t('fertilizerGuidance.applicationSchedule')}
                  </h3>
                  <p className="text-sm text-muted-foreground">{result.applicationSchedule}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg border border-border bg-card/50">
                    <h3 className="font-semibold text-sm mb-1">{t('fertilizerGuidance.dosagePerAcre')}</h3>
                    <p className="text-xs text-muted-foreground">{result.dosagePerAcre}</p>
                  </div>
                  <div className="p-3 rounded-lg border border-border bg-card/50">
                    <h3 className="font-semibold text-sm mb-1 flex items-center gap-1">
                      <IndianRupee className="h-3 w-3" /> {t('fertilizerGuidance.estimatedCost')}
                    </h3>
                    <p className="text-xs text-muted-foreground">{result.estimatedCost}</p>
                  </div>
                </div>

                <div className="p-4 rounded-lg border border-border bg-card/50">
                  <h3 className="font-semibold text-sm mb-2">{t('fertilizerGuidance.alternativeOptions')}</h3>
                  <p className="text-xs text-muted-foreground">{result.alternativeOptions}</p>
                </div>

                <div className="p-4 rounded-lg border border-yellow-500/30 bg-yellow-500/5">
                  <h3 className="font-semibold flex items-center gap-2 mb-2 text-yellow-400 text-sm">
                    <AlertCircle className="h-4 w-4" /> {t('fertilizerGuidance.precautions')}
                  </h3>
                  <p className="text-xs text-muted-foreground">{result.precautions}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
