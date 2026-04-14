"use client";

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Sprout, Bug, LineChart, Leaf, CalendarDays, Users,
  FileText, MessageSquare, HelpCircle, Thermometer,
  Droplets, CloudRain, Wind, AlertTriangle, CheckCircle,
  TrendingUp, User, ChevronRight
} from 'lucide-react';
import { mockFarmer, mockTodayAdvisory, mockWeather, mockSensorReadings } from '@/lib/data';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

const features = [
  { icon: Sprout, titleKey: 'nav.suggestCrop', descriptionKey: 'dashboard.features.suggestCrop', href: '/suggest-crop', color: 'text-green-400' },
  { icon: Bug, titleKey: 'nav.reportSymptoms', descriptionKey: 'dashboard.features.reportSymptoms', href: '/report-symptoms', color: 'text-red-400' },
  { icon: LineChart, titleKey: 'nav.marketPrices', descriptionKey: 'dashboard.features.marketPrices', href: '/market-prices', color: 'text-blue-400' },
  { icon: Leaf, titleKey: 'nav.fertilizerGuidance', descriptionKey: 'dashboard.features.fertilizerGuidance', href: '/fertilizer-guidance', color: 'text-yellow-400' },
  { icon: CalendarDays, titleKey: 'nav.cropCalendar', descriptionKey: 'dashboard.features.cropCalendar', href: '/crop-calendar', color: 'text-purple-400' },
  { icon: MessageSquare, titleKey: 'nav.chatbot', descriptionKey: 'dashboard.features.chatbot', href: '/chatbot', color: 'text-cyan-400' },
  { icon: Users, titleKey: 'nav.community', descriptionKey: 'dashboard.features.community', href: '/community', color: 'text-pink-400' },
  { icon: FileText, titleKey: 'nav.history', descriptionKey: 'dashboard.features.history', href: '/history', color: 'text-orange-400' },
  { icon: MessageSquare, titleKey: 'nav.consultExpert', descriptionKey: 'dashboard.features.consultExpert', href: '/consult-expert', color: 'text-cyan-400' },
  { icon: HelpCircle, titleKey: 'nav.helpSupport', descriptionKey: 'dashboard.features.helpSupport', href: '/help-support', color: 'text-muted-foreground' },
];

const statusColors = { good: 'text-green-400 border-green-400/30 bg-green-400/10', warning: 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10', critical: 'text-red-400 border-red-400/30 bg-red-400/10' };
const statusIcons = { good: CheckCircle, warning: AlertTriangle, critical: AlertTriangle };

const latestMoisture = mockSensorReadings[mockSensorReadings.length - 1]?.value ?? 0;

export default function DashboardPage() {
  const { t } = useI18n();
  const StatusIcon = statusIcons[mockTodayAdvisory.status];

  return (
    <div className="flex flex-col min-h-screen w-full">
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-foreground font-headline">
              {t('dashboard.greeting')}, {mockFarmer.name.split(' ')[0]} 👋
            </h1>
            <p className="text-muted-foreground mt-1">{t('dashboard.summary')}</p>
          </div>
          <Link href="/profile">
            <Button variant="outline" className="gap-2">
              <User className="h-4 w-4" /> {t('dashboard.profileButton')}
            </Button>
          </Link>
        </div>

        {/* Top stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Thermometer className="h-8 w-8 text-orange-400 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">{t('dashboard.temperature')}</p>
                  <p className="text-2xl font-bold">{mockWeather.temp}°C</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Droplets className="h-8 w-8 text-blue-400 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">{t('dashboard.humidity')}</p>
                  <p className="text-2xl font-bold">{mockWeather.humidity}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <CloudRain className="h-8 w-8 text-sky-400 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">{t('dashboard.rainfall')}</p>
                  <p className="text-2xl font-bold">{mockWeather.rainfall} mm</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Droplets className={cn("h-8 w-8 shrink-0", latestMoisture < 35 ? "text-red-400" : "text-green-400")} />
                <div>
                  <p className="text-xs text-muted-foreground">{t('dashboard.soilMoisture')}</p>
                  <p className="text-2xl font-bold">{latestMoisture.toFixed(0)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Advisory + Forecast row */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Today's Advisory */}
          <Card className={cn("bg-card border", statusColors[mockTodayAdvisory.status])}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-headline flex items-center gap-2">
                  <StatusIcon className={cn("h-5 w-5", mockTodayAdvisory.status === 'good' ? 'text-green-400' : mockTodayAdvisory.status === 'warning' ? 'text-yellow-400' : 'text-red-400')} />
                  {t('dashboard.todaysAdvisory')}
                </CardTitle>
                <Badge className={cn("capitalize text-xs", statusColors[mockTodayAdvisory.status])}>
                  {t(`dashboard.status.${mockTodayAdvisory.status}`)}
                </Badge>
              </div>
              <CardDescription>
                {t('dashboard.generatedOn')} {mockTodayAdvisory.timestamp.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm mb-3">{mockTodayAdvisory.advisoryText}</p>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <Badge variant="secondary" className="capitalize">{mockTodayAdvisory.actionType}</Badge>
                <span>{t('dashboard.aiConfidence')}: {((mockTodayAdvisory.confidence ?? 0) * 100).toFixed(0)}%</span>
              </div>
              <Link href="/history">
                <Button variant="outline" size="sm" className="mt-3 w-full gap-1 text-xs">
                  {t('dashboard.viewAllReports')} <ChevronRight className="h-3 w-3" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Weather forecast */}
          <Card className="bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-headline flex items-center gap-2">
                <CloudRain className="h-5 w-5 text-sky-400" /> {t('dashboard.weatherForecast')}
              </CardTitle>
              <CardDescription>{mockWeather.forecast}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'dashboard.weatherDay.today', temp: mockWeather.temp, icon: '☀️', rain: 0 },
                  { label: 'dashboard.weatherDay.tomorrow', temp: mockWeather.temp - 1, icon: '⛅', rain: 2 },
                  { label: 'dashboard.weatherDay.day3', temp: mockWeather.temp + 2, icon: '🌧️', rain: 12 },
                ].map((day) => (
                  <div key={day.label} className="p-3 rounded-lg bg-muted/30 text-center">
                    <p className="text-xs text-muted-foreground">{t(day.label)}</p>
                    <div className="text-2xl my-1">{day.icon}</div>
                    <p className="font-bold text-sm">{day.temp}°C</p>
                    <p className="text-xs text-blue-400">{day.rain}mm {t('dashboard.rainfall')}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-3 text-center">
                {t('dashboard.location')}: {mockFarmer.location.lat.toFixed(2)}°N, {mockFarmer.location.lon.toFixed(2)}°E
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Farm snapshot */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="font-headline text-base">{t('dashboard.farmSnapshotTitle')}</CardTitle>
            <CardDescription>{t('dashboard.farmSnapshotDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground text-xs mb-1">{t('dashboard.farmer')}</p>
                <p className="font-semibold">{mockFarmer.name}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs mb-1">{t('dashboard.landArea')}</p>
                <p className="font-semibold">{mockFarmer.landArea} {t('dashboard.acres')}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs mb-1">{t('dashboard.soilType')}</p>
                <p className="font-semibold">{mockFarmer.soilType}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs mb-1">{t('dashboard.currentCrops')}</p>
                <div className="flex flex-wrap gap-1">
                  {mockFarmer.crops.map((c) => <Badge key={c} variant="secondary" className="text-xs">{c}</Badge>)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Feature grid */}
        <div>
          <h2 className="text-2xl font-bold font-headline mb-6">{t('dashboard.allFeatures')}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {features.map((feature) => (
              <Link href={feature.href} key={feature.titleKey} className="block group">
                <Card className="h-full bg-card hover:bg-white/5 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
                  <CardHeader className="flex flex-col items-center text-center pb-2">
                    <div className="p-3 bg-background rounded-full mb-3">
                      <feature.icon className={cn("w-7 h-7", feature.color)} />
                    </div>
                    <CardTitle className="text-base font-headline font-bold">{t(feature.titleKey)}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center pt-0">
                    <p className="text-xs text-muted-foreground">{t(feature.descriptionKey)}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
