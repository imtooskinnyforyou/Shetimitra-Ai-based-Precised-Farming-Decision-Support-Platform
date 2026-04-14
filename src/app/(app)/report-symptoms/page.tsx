"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { analyzeSymptomsAction } from "./actions";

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
  FormDescription,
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
import { mockCropCalendar } from "@/lib/data";
import { LoaderCircle, CheckCircle, AlertTriangle } from "lucide-react";
import Image from "next/image";
import type { AnalyzeSymptomsOutput } from "@/ai/flows/analyze-symptoms-and-recommend-treatment";
import { useI18n } from "@/lib/i18n";

const MAX_FILE_SIZE = 5000000; // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const formSchema = z.object({
  crop: z.string().min(1, "Please select a crop."),
  description: z.string().min(10, "Please describe the symptoms in at least 10 characters."),
  photo: z.any()
    .refine((files) => files?.length == 1, "Image is required.")
    .refine((files) => files?.[0]?.size <= MAX_FILE_SIZE, `Max file size is 5MB.`)
    .refine(
      (files) => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
      ".jpg, .jpeg, .png and .webp files are accepted."
    ),
});

export default function ReportSymptomsPage() {
  const { t } = useI18n();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<AnalyzeSymptomsOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      crop: "",
      description: "",
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    setResult(null);
    setError(null);
    
    if (!preview) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not read the uploaded image.",
      });
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await analyzeSymptomsAction({
        crop: values.crop,
        description: values.description,
        photoDataUri: preview,
      });

      if (response) {
        setResult(response);
      } else {
        throw new Error("Analysis failed. The AI model did not return a response.");
      }

    } catch (e: any) {
      setError(e.message || "An unknown error occurred.");
      toast({
        variant: "destructive",
        title: t('reportSymptoms.analysisFailed'),
        description: e.message || t('reportSymptoms.errorDescription'),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="container mx-auto max-w-5xl py-12 px-4">
      <div className="text-center space-y-2 mb-12">
        <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl font-headline">{t('reportSymptoms.title')}</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          {t('reportSymptoms.subtitle')}
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>{t('reportSymptoms.cardTitle')}</CardTitle>
            <CardDescription>{t('reportSymptoms.cardDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="crop"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('reportSymptoms.cropType')}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t('reportSymptoms.selectCrop')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {mockCropCalendar.map((c) => (
                            <SelectItem key={c.crop} value={c.crop}>
                              {c.crop}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('reportSymptoms.symptomDescription')}</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={t('reportSymptoms.symptomPlaceholder')}
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        {t('reportSymptoms.symptomHint')}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="photo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('reportSymptoms.photoLabel')}</FormLabel>
                      <FormControl>
                        <Input 
                          type="file" 
                          accept="image/*"
                          onChange={(e) => {
                            field.onChange(e.target.files);
                            handleFileChange(e);
                          }}
                        />
                      </FormControl>
                       {preview && (
                        <div className="mt-4">
                          <Image src={preview} alt="Image preview" width={150} height={100} className="rounded-md object-cover"/>
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isSubmitting} className="w-full">
                  {isSubmitting && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                  {isSubmitting ? t('reportSymptoms.analyzing') : t('reportSymptoms.analyzeButton')}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="flex flex-col bg-card">
          <CardHeader>
            <CardTitle>{t('reportSymptoms.analysisResult')}</CardTitle>
            <CardDescription>{t('reportSymptoms.analysisResultDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow flex items-center justify-center">
            {isSubmitting && (
              <div className="text-center text-muted-foreground">
                <LoaderCircle className="mx-auto h-12 w-12 animate-spin text-primary" />
                <p className="mt-4">{t('reportSymptoms.analyzingWait')}</p>
              </div>
            )}
            {error && (
              <div className="text-center text-destructive">
                <AlertTriangle className="mx-auto h-12 w-12" />
                <p className="mt-4 font-semibold">{t('reportSymptoms.error')}</p>
                <p className="text-sm">{error}</p>
              </div>
            )}
            {result && (
              <div className="space-y-6 text-left w-full">
                <div>
                  <h3 className="font-headline text-lg font-semibold flex items-center gap-2">
                    <CheckCircle className="text-primary" />
                    {t('reportSymptoms.diagnosis')}
                  </h3>
                  <p className="text-muted-foreground">{result.diagnosis}</p>
                </div>
                <div>
                  <h3 className="font-headline text-lg font-semibold flex items-center gap-2">
                    <CheckCircle className="text-primary" />
                    {t('reportSymptoms.recommendations')}
                  </h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">{result.recommendations}</p>
                </div>
              </div>
            )}
            {!isSubmitting && !error && !result && (
              <div className="text-center text-muted-foreground">
                <p>{t('reportSymptoms.resultsPlaceholder')}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
