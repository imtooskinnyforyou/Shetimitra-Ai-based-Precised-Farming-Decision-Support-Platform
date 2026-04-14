"use client";

import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent
} from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Line, LineChart } from 'recharts';
import { mockSensorReadings, mockFarmers } from '@/lib/data';
import { useI18n } from '@/lib/i18n';

const chartData = mockSensorReadings.map(reading => ({
  time: reading.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  value: reading.value.toFixed(2),
}));

const feedbackData = [
  { feedback: 'Useful', count: 85, fill: 'var(--color-good)' },
  { feedback: 'Not Useful', count: 15, fill: 'var(--color-bad)' },
];

const chartConfig = {
    value: {
      label: 'Soil Moisture (%)',
      color: 'hsl(var(--primary))',
    },
    good: {
      label: 'Useful',
      color: 'hsl(var(--chart-1))',
    },
    bad: {
      label: 'Not Useful',
      color: 'hsl(var(--destructive))',
    },
};

export default function AdminPage() {
  const { t } = useI18n();

  return (
    <div className="container mx-auto max-w-7xl py-12 px-4 space-y-8">
      <div className="space-y-2 text-center">
        <h1 className="text-4xl font-extrabold font-headline">{t('admin.title')}</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          {t('admin.subtitle')}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>{t('admin.soilMoistureTrend')}</CardTitle>
            <CardDescription>{t('admin.soilMoistureDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <LineChart data={chartData}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis />
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="line" />}
                />
                <Line
                  dataKey="value"
                  type="monotone"
                  stroke="var(--color-value)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="bg-card">
          <CardHeader>
            <CardTitle>{t('admin.advisoryFeedback')}</CardTitle>
            <CardDescription>{t('admin.advisoryFeedbackDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px] w-full">
               <BarChart data={feedbackData} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" hide />
                <YAxis
                  dataKey="feedback"
                  type="category"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  tickFormatter={(value) => t(`history.${value.toLowerCase().replace(' ','')}`)}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="count" radius={4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card">
        <CardHeader>
          <CardTitle>{t('admin.farmerOverview')}</CardTitle>
          <CardDescription>{t('admin.farmerOverviewDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('admin.name')}</TableHead>
                <TableHead>{t('admin.phone')}</TableHead>
                <TableHead>{t('admin.soilType')}</TableHead>
                <TableHead>{t('admin.crops')}</TableHead>
                <TableHead>{t('admin.landArea')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockFarmers.map((farmer) => (
                <TableRow key={farmer.id}>
                  <TableCell>{farmer.name}</TableCell>
                  <TableCell>{farmer.phone}</TableCell>
                  <TableCell>{farmer.soilType}</TableCell>
                  <TableCell>{farmer.crops.join(', ')}</TableCell>
                  <TableCell>{farmer.landArea}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
