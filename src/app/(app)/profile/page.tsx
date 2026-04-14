"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage
} from "@/components/ui/form";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { mockFarmer } from "@/lib/data";
import { User, MapPin, Sprout, Save, Edit, CheckCircle, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

const soilTypes = ["Alluvial", "Black", "Red", "Laterite", "Sandy", "Clay", "Loamy"];
const allCrops = ["Wheat", "Rice", "Maize", "Sugarcane", "Cotton", "Soybean", "Groundnut", "Chickpea", "Mustard", "Vegetables", "Fruits", "Pulses"];
const languages = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी (Hindi)" },
  { code: "mr", label: "मराठी (Marathi)" },
];

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  phone: z.string().regex(/^\+?[0-9]{10,13}$/, "Enter a valid phone number."),
  language: z.enum(["en", "hi", "mr"]),
  locationLat: z.coerce.number().min(-90).max(90),
  locationLon: z.coerce.number().min(-180).max(180),
  landArea: z.coerce.number().min(0.1, "Land area must be at least 0.1 acres."),
  soilType: z.string().min(1, "Please select a soil type."),
});

export default function ProfilePage() {
  const [editing, setEditing] = useState(false);
  const [selectedCrops, setSelectedCrops] = useState<string[]>(mockFarmer.crops);
  const [saved, setSaved] = useState(false);
  const { toast } = useToast();
  const { t } = useI18n();

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: mockFarmer.name,
      phone: mockFarmer.phone,
      language: mockFarmer.language,
      locationLat: mockFarmer.location.lat,
      locationLon: mockFarmer.location.lon,
      landArea: mockFarmer.landArea,
      soilType: mockFarmer.soilType,
    },
  });

  function toggleCrop(crop: string) {
    setSelectedCrops((prev) =>
      prev.includes(crop) ? prev.filter((c) => c !== crop) : [...prev, crop]
    );
  }

  function onSubmit(values: z.infer<typeof profileSchema>) {
    console.log("Saving profile:", { ...values, crops: selectedCrops });
    setSaved(true);
    setEditing(false);
    toast({
      title: t('profile.profileUpdated'),
      description: t('profile.profileUpdated'),
    });
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="container mx-auto max-w-4xl py-12 px-4">
      <div className="text-center space-y-2 mb-10">
        <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl font-headline">
          {t('profile.title')}
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          {t('profile.subtitle')}
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="bg-card md:col-span-1">
          <CardContent className="p-6 flex flex-col items-center text-center gap-4">
            <div className="w-20 h-20 rounded-full bg-primary/20 border-2 border-primary flex items-center justify-center">
              <User className="h-10 w-10 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-headline">{form.watch("name")}</h2>
              <p className="text-sm text-muted-foreground flex items-center gap-1 justify-center mt-1">
                <Phone className="h-3 w-3" /> {form.watch("phone")}
              </p>
            </div>
            <div className="w-full space-y-2 text-left text-sm">
              <div className="flex items-center gap-2 p-2 rounded bg-muted/30">
                <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-muted-foreground">
                  {form.watch("locationLat").toFixed(4)}, {form.watch("locationLon").toFixed(4)}
                </span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded bg-muted/30">
                <Sprout className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-muted-foreground">{form.watch("landArea")} {t('profile.acres')} · {form.watch("soilType")} {t('profile.soilType')}</span>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-2">{t('profile.crops')}</p>
              <div className="flex flex-wrap gap-1 justify-center">
                {selectedCrops.map((c) => (
                  <Badge key={c} variant="secondary" className="text-xs">{c}</Badge>
                ))}
                {selectedCrops.length === 0 && <p className="text-xs text-muted-foreground">{t('profile.noneSelected')}</p>}
              </div>
            </div>
            {!editing && (
              <Button onClick={() => setEditing(true)} variant="outline" className="w-full gap-2">
                <Edit className="h-4 w-4" /> {t('profile.editProfile')}
              </Button>
            )}
            {saved && (
              <p className="text-green-400 text-sm flex items-center gap-1">
                <CheckCircle className="h-4 w-4" /> {t('profile.profileUpdated')}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card md:col-span-2">
          <CardHeader>
            <CardTitle>{editing ? t('profile.editProfile') : t('profile.personalInfo')}</CardTitle>
            <CardDescription>
              {editing ? t('profile.editingDescription') : t('profile.viewingDescription')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('profile.name')}</FormLabel>
                      <FormControl>
                        <Input {...field} disabled={!editing} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('profile.phone')}</FormLabel>
                      <FormControl>
                        <Input {...field} disabled={!editing} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <FormField control={form.control} name="language" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('profile.language')}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={!editing}>
                      <FormControl>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {languages.map((l) => <SelectItem key={l.code} value={l.code}>{l.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="locationLat" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('profile.location')} ({t('profile.latitude')})</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.0001" {...field} disabled={!editing} />
                      </FormControl>
                      <FormDescription className="text-xs">{t('profile.latitudeHint')}</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="locationLon" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('profile.location')} ({t('profile.longitude')})</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.0001" {...field} disabled={!editing} />
                      </FormControl>
                      <FormDescription className="text-xs">{t('profile.longitudeHint')}</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="landArea" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('profile.landArea')}</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" min="0.1" {...field} disabled={!editing} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="soilType" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('profile.soilType')}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={!editing}>
                        <FormControl>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {soilTypes.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">{t('profile.crops')}</label>
                  <div className="flex flex-wrap gap-2">
                    {allCrops.map((crop) => (
                      <button
                        key={crop}
                        type="button"
                        disabled={!editing}
                        onClick={() => toggleCrop(crop)}
                        className={cn(
                          "px-3 py-1 rounded-full text-sm border transition-colors",
                          selectedCrops.includes(crop)
                            ? "border-primary bg-primary/20 text-primary"
                            : "border-border text-muted-foreground hover:border-primary/50",
                          !editing && "cursor-default opacity-70"
                        )}
                      >
                        {crop}
                      </button>
                    ))}
                  </div>
                  {selectedCrops.length === 0 && (
                    <p className="text-xs text-destructive mt-1">{t('profile.selectAtLeastOneCrop')}</p>
                  )}
                </div>

                {editing && (
                  <div className="flex gap-3 pt-2">
                    <Button type="submit" className="gap-2" disabled={selectedCrops.length === 0}>
                      <Save className="h-4 w-4" /> {t('profile.saveProfile')}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => { setEditing(false); form.reset(); }}>
                      {t('profile.cancel')}
                    </Button>
                  </div>
                )}
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
