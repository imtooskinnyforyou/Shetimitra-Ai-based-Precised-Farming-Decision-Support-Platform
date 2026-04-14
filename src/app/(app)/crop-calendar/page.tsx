"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { mockCropCalendar } from "@/lib/data";
import { CalendarDays, Droplets, Sprout, Wheat } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const extendedCropCalendar = [
  ...mockCropCalendar,
  { crop: "Cotton", sow_start: "05-01", sow_end: "06-30", harvest_start: "10-01", harvest_end: "01-31", water_req: 700 },
  { crop: "Soybean", sow_start: "06-15", sow_end: "07-15", harvest_start: "10-01", harvest_end: "11-15", water_req: 500 },
  { crop: "Groundnut", sow_start: "06-01", sow_end: "07-31", harvest_start: "10-01", harvest_end: "11-30", water_req: 550 },
  { crop: "Chickpea", sow_start: "10-15", sow_end: "11-30", harvest_start: "02-15", harvest_end: "03-31", water_req: 350 },
];

function dateToMonth(dateStr: string): number {
  return parseInt(dateStr.split("-")[0]) - 1;
}

function getBarWidth(startStr: string, endStr: string): { left: number; width: number } {
  const startMonth = dateToMonth(startStr);
  const endMonth = dateToMonth(endStr);
  const left = (startMonth / 12) * 100;
  let width = ((endMonth - startMonth + 1) / 12) * 100;
  if (width <= 0) width = (1 / 12) * 100;
  return { left, width };
}

const currentMonth = new Date().getMonth();

const waterReqColor = (req: number) => {
  if (req < 500) return "text-green-400";
  if (req < 1000) return "text-yellow-400";
  return "text-blue-400";
};

export default function CropCalendarPage() {
  const [selectedCrop, setSelectedCrop] = useState<string | null>(null);
  const { t } = useI18n();

  const selected = extendedCropCalendar.find((c) => c.crop === selectedCrop);

  const waterReqLabel = (req: number) => {
    if (req < 500) return t('cropCalendar.low');
    if (req < 1000) return t('cropCalendar.moderate');
    return t('cropCalendar.high');
  };

  return (
    <div className="container mx-auto max-w-7xl py-12 px-4">
      <div className="text-center space-y-2 mb-12">
        <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl font-headline">
          {t('cropCalendar.title')}
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          {t('cropCalendar.subtitle')}
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {extendedCropCalendar.map((crop) => {
          const sowBar = getBarWidth(crop.sow_start, crop.sow_end);
          const harvestBar = getBarWidth(crop.harvest_start, crop.harvest_end);
          const isSelected = selectedCrop === crop.crop;
          const isSowingSeason = currentMonth >= dateToMonth(crop.sow_start) && currentMonth <= dateToMonth(crop.sow_end);
          const isHarvestSeason = currentMonth >= dateToMonth(crop.harvest_start) && currentMonth <= dateToMonth(crop.harvest_end);

          return (
            <Card
              key={crop.crop}
              onClick={() => setSelectedCrop(isSelected ? null : crop.crop)}
              className={cn(
                "bg-card cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-0.5",
                isSelected && "ring-2 ring-primary"
              )}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-headline flex items-center gap-2">
                    <Wheat className="h-4 w-4 text-primary" /> {crop.crop}
                  </CardTitle>
                  <div className="flex gap-1">
                    {isSowingSeason && <Badge variant="outline" className="text-xs text-green-400 border-green-400/30">{t('cropCalendar.sowNow')}</Badge>}
                    {isHarvestSeason && <Badge variant="outline" className="text-xs text-yellow-400 border-yellow-400/30">{t('cropCalendar.harvestNow')}</Badge>}
                  </div>
                </div>
                <div className={cn("text-sm flex items-center gap-1", waterReqColor(crop.water_req))}>
                  <Droplets className="h-3 w-3" /> {waterReqLabel(crop.water_req)} {t('cropCalendar.waterRequirement')} ({crop.water_req}mm/season)
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  {months.map((m) => (
                    <span key={m} className={cn("w-[8.33%] text-center", currentMonth === months.indexOf(m) && "text-primary font-bold")}>{t(`cropCalendar.${m.toLowerCase()}`)}</span>
                  ))}
                </div>

                <div className="relative h-4 mb-1 rounded bg-muted/30">
                  <div
                    className="absolute h-full rounded bg-green-500/70"
                    style={{ left: `${sowBar.left}%`, width: `${sowBar.width}%` }}
                  />
                  <div
                    className="absolute top-0 h-full w-0.5 bg-white/40"
                    style={{ left: `${((currentMonth + 0.5) / 12) * 100}%` }}
                  />
                </div>

                <div className="relative h-4 rounded bg-muted/30">
                  <div
                    className="absolute h-full rounded bg-yellow-500/70"
                    style={{ left: `${harvestBar.left}%`, width: `${harvestBar.width}%` }}
                  />
                  <div
                    className="absolute top-0 h-full w-0.5 bg-white/40"
                    style={{ left: `${((currentMonth + 0.5) / 12) * 100}%` }}
                  />
                </div>

                <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-2 rounded bg-green-500/70" /> {t('cropCalendar.sowing')}
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-2 rounded bg-yellow-500/70" /> {t('cropCalendar.harvest')}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {selected && (
        <Card className="bg-card border-primary/30">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2">
              <Sprout className="h-6 w-6 text-primary" /> {selected.crop} — {t('cropCalendar.detailedCalendar')}
            </CardTitle>
            <CardDescription>{t('cropCalendar.completeGuide', undefined, { crop: selected.crop })}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-lg border border-green-500/30 bg-green-500/5">
                <h3 className="font-semibold text-green-400 mb-1 flex items-center gap-1">
                  <CalendarDays className="h-4 w-4" /> {t('cropCalendar.sowingWindow')}
                </h3>
                <p className="text-sm">{t(`cropCalendar.${months[dateToMonth(selected.sow_start)].toLowerCase()}`)} – {t(`cropCalendar.${months[dateToMonth(selected.sow_end)].toLowerCase()}`)}</p>
                <p className="text-xs text-muted-foreground mt-1">{t('cropCalendar.sowingHint')}</p>
              </div>
              <div className="p-4 rounded-lg border border-yellow-500/30 bg-yellow-500/5">
                <h3 className="font-semibold text-yellow-400 mb-1 flex items-center gap-1">
                  <CalendarDays className="h-4 w-4" /> {t('cropCalendar.harvestWindow')}
                </h3>
                <p className="text-sm">{t(`cropCalendar.${months[dateToMonth(selected.harvest_start)].toLowerCase()}`)} – {t(`cropCalendar.${months[dateToMonth(selected.harvest_end)].toLowerCase()}`)}</p>
                <p className="text-xs text-muted-foreground mt-1">{t('cropCalendar.harvestHint')}</p>
              </div>
              <div className="p-4 rounded-lg border border-blue-500/30 bg-blue-500/5">
                <h3 className="font-semibold text-blue-400 mb-1 flex items-center gap-1">
                  <Droplets className="h-4 w-4" /> {t('cropCalendar.waterRequirement')}
                </h3>
                <p className="text-sm">{selected.water_req} mm/season</p>
                <p className="text-xs text-muted-foreground mt-1">{waterReqLabel(selected.water_req)} {t('cropCalendar.waterRequirement')}.</p>
              </div>
              <div className="p-4 rounded-lg border border-border bg-card/50">
                <h3 className="font-semibold mb-1">{t('cropCalendar.growingDuration')}</h3>
                <p className="text-sm">
                  {Math.abs(dateToMonth(selected.harvest_start) - dateToMonth(selected.sow_end) + 2)} {t('cropCalendar.monthsApprox')}
                </p>
                <p className="text-xs text-muted-foreground mt-1">{t('cropCalendar.durationHint')}</p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="font-semibold mb-3">{t('cropCalendar.yearRoundTimeline')}</h3>
              <div className="flex justify-between text-xs text-muted-foreground mb-2">
                {months.map((m, i) => (
                  <span key={m} className={cn("w-[8.33%] text-center text-sm", currentMonth === i && "text-primary font-bold")}>{t(`cropCalendar.${m.toLowerCase()}`)}</span>
                ))}
              </div>
              <div className="relative h-6 mb-2 rounded-lg bg-muted/30 overflow-hidden">
                {(() => {
                  const b = getBarWidth(selected.sow_start, selected.sow_end);
                  return <div className="absolute h-full rounded bg-green-500/80 flex items-center justify-center text-xs font-semibold text-black" style={{ left: `${b.left}%`, width: `${b.width}%` }}>{t('cropCalendar.sow')}</div>;
                })()}
                <div className="absolute top-0 h-full w-1 bg-white/50 rounded" style={{ left: `${((currentMonth + 0.5) / 12) * 100}%` }} />
              </div>
              <div className="relative h-6 rounded-lg bg-muted/30 overflow-hidden">
                {(() => {
                  const b = getBarWidth(selected.harvest_start, selected.harvest_end);
                  return <div className="absolute h-full rounded bg-yellow-500/80 flex items-center justify-center text-xs font-semibold text-black" style={{ left: `${b.left}%`, width: `${b.width}%` }}>{t('cropCalendar.harvest')}</div>;
                })()}
                <div className="absolute top-0 h-full w-1 bg-white/50 rounded" style={{ left: `${((currentMonth + 0.5) / 12) * 100}%` }} />
              </div>
              <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                <span className="inline-block w-1 h-3 bg-white/50 rounded" /> {t('cropCalendar.currentMonthHint')}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
