'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ArrowUpRight, Sparkles, AlertTriangle, Video } from 'lucide-react';
import type { Alert } from '@/lib/types';
import { summarizeAlerts, SummarizeAlertsOutput } from '@/ai/flows/summarize-alerts';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '../ui/skeleton';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

function ClientTime({ timestamp }: { timestamp: string }) {
  const [timeAgo, setTimeAgo] = useState('');

  useEffect(() => {
    setTimeAgo(formatDistanceToNow(new Date(timestamp), { addSuffix: true }));
  }, [timestamp]);

  if (!timeAgo) {
    return <Skeleton className="h-4 w-[100px]" />;
  }

  return <>{timeAgo}</>;
}

interface RecentAlertsProps {
  alerts: Alert[];
}

export default function RecentAlerts({ alerts }: RecentAlertsProps) {
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [summary, setSummary] = useState<SummarizeAlertsOutput | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const { toast } = useToast();

  const recentAlerts = alerts.slice(0, 4);

  const handleSummarize = async () => {
    setIsSummarizing(true);
    setIsSummaryOpen(true);
    setSummary(null);
    try {
      const result = await summarizeAlerts({
        alerts: recentAlerts.map(a => ({
          cameraId: a.cameraId,
          timestamp: a.timestamp,
          details: a.details,
        })),
      });
      setSummary(result);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'Could not generate AI summary.',
        variant: 'destructive',
      });
      setIsSummaryOpen(false);
    } finally {
      setIsSummarizing(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Recent Detections</CardTitle>
          <CardDescription>
            The latest face detection alerts from your cameras.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="hidden sm:table-cell">Camera</TableHead>
                <TableHead>Details</TableHead>
                <TableHead className="text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentAlerts.length > 0 ? (
                recentAlerts.map(alert => (
                  <TableRow key={alert.id}>
                    <TableCell className="hidden sm:table-cell">
                      <div className="font-medium">{alert.cameraName}</div>
                      <div className="hidden text-sm text-muted-foreground md:inline">
                        {alert.cameraId}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <Image
                          src={alert.imageUrl}
                          alt="Alert thumbnail"
                          width={64}
                          height={48}
                          className="aspect-video hidden rounded-md object-cover md:block"
                        />
                        <p>{alert.details}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      <ClientTime timestamp={alert.timestamp} />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="h-24 text-center">
                    No recent alerts.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="justify-between">
          <Button variant="outline" onClick={handleSummarize} disabled={isSummarizing}>
            <Sparkles className="mr-2 h-4 w-4" />
            {isSummarizing ? 'Summarizing...' : 'Summarize'}
          </Button>
          <Button asChild variant="ghost">
            <Link href="/dashboard/alerts">
              View All
              <ArrowUpRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardFooter>
      </Card>

      <Dialog open={isSummaryOpen} onOpenChange={setIsSummaryOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>AI-Powered Alert Summary</DialogTitle>
            <DialogDescription>
              Here is a summary of the latest alerts, grouped by camera.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto pr-4">
          {isSummarizing || !summary ? (
             <div className="space-y-4 py-4">
                <div className="space-y-2">
                    <Skeleton className="h-8 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                </div>
                 <div className="space-y-2">
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-4 w-full" />
                </div>
             </div>
          ) : (
            <Accordion type="single" collapsible className="w-full" defaultValue={`item-${summary.summary[0]?.cameraName}`}>
              {summary.summary.map((camSummary, index) => (
                <AccordionItem value={`item-${camSummary.cameraName}`} key={index}>
                  <AccordionTrigger className="font-medium">
                    <div className="flex items-center gap-2">
                      <Video className="h-5 w-5 text-primary" />
                      {camSummary.cameraName}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="flex flex-col gap-4 pl-2">
                      <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                        {camSummary.alerts.map((alert, i) => (
                          <li key={i}>{alert}</li>
                        ))}
                      </ul>
                      {camSummary.pattern && (
                        <div className="rounded-md border border-amber-500/50 bg-amber-500/10 p-3 text-sm">
                          <div className="flex items-start gap-3">
                            <AlertTriangle className="h-5 w-5 flex-shrink-0 text-amber-500" />
                            <div>
                                <h4 className="font-semibold text-amber-600 dark:text-amber-400">Noteworthy Pattern</h4>
                                <p className="mt-1 text-amber-700/80 dark:text-amber-300/80">{camSummary.pattern}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
