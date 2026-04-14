"use client";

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
import { Badge } from '@/components/ui/badge';
import { mockAdvisories } from '@/lib/data';
import { cn } from '@/lib/utils';
import type { AdvisoryStatus } from '@/lib/types';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const statusStyles: Record<AdvisoryStatus, string> = {
  good: 'bg-green-100/10 text-green-300 border-green-300/20',
  warning: 'bg-yellow-100/10 text-yellow-300 border-yellow-300/20',
  critical: 'bg-red-100/10 text-red-300 border-red-300/20',
};

export default function HistoryPage() {
  const { t } = useI18n();
  const advisories = mockAdvisories;

  return (
    <div className="container mx-auto max-w-7xl py-12 px-4">
      <div className="space-y-2 mb-12 text-center">
        <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl font-headline">{t('history.title')}</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          {t('history.subtitle')}
        </p>
      </div>

      <Card className="bg-card">
        <CardHeader>
          <CardTitle>{t('history.cardTitle')}</CardTitle>
          <CardDescription>
            {t('history.cardDescription')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('history.date')}</TableHead>
                <TableHead>{t('history.advisory')}</TableHead>
                <TableHead>{t('history.type')}</TableHead>
                <TableHead>{t('history.status')}</TableHead>
                <TableHead className="text-right">{t('history.feedback')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {advisories.map((advisory) => (
                <TableRow key={advisory.id}>
                  <TableCell>
                    {advisory.timestamp.toLocaleDateString()}
                  </TableCell>
                  <TableCell className="max-w-sm">
                    {advisory.advisoryText}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="capitalize">
                      {advisory.actionType}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={cn('capitalize', statusStyles[advisory.status])}>
                      {advisory.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {advisory.feedback === 'useful' && (
                      <div className="flex items-center justify-end gap-2 text-green-400">
                        <ThumbsUp className="h-4 w-4" />
                        <span>{t('history.useful')}</span>
                      </div>
                    )}
                    {advisory.feedback === 'not-useful' && (
                      <div className="flex items-center justify-end gap-2 text-red-400">
                        <ThumbsDown className="h-4 w-4" />
                        <span>{t('history.notUseful')}</span>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
