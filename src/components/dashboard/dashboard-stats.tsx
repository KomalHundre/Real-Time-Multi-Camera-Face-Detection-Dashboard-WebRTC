'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Video, Bell, CheckCircle } from 'lucide-react';
import type { Camera, Alert } from '@/lib/types';
import { useEffect, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';

interface DashboardStatsProps {
  cameras: Camera[];
  alerts: Alert[];
}

function ClientTime({ timestamp }: { timestamp: string }) {
  const [timeAgo, setTimeAgo] = useState('');

  useEffect(() => {
    const update = () => setTimeAgo(formatDistanceToNow(new Date(timestamp), { addSuffix: true }));
    update();
    const timer = setInterval(update, 60000); // Update every minute
    return () => clearInterval(timer);
  }, [timestamp]);

  if (!timeAgo) {
    return <>...</>;
  }

  return <>{timeAgo}</>;
}


export default function DashboardStats({ cameras, alerts }: DashboardStatsProps) {
  const [activeCameras, setActiveCameras] = useState(0);
  const [totalAlerts, setTotalAlerts] = useState(0);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    setActiveCameras(cameras.filter(c => c.isStreaming).length);
  }, [cameras]);

  useEffect(() => {
    const twentyFourHoursAgo = new Date().getTime() - 24 * 60 * 60 * 1000;
    setTotalAlerts(alerts.filter(a => new Date(a.timestamp).getTime() > twentyFourHoursAgo).length);
  }, [alerts]);
  
  const lastAlertTimestamp = alerts.length > 0 ? alerts[0].timestamp : null;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Cameras</CardTitle>
          <Video className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{activeCameras}</div>
          <p className="text-xs text-muted-foreground">of {cameras.length} total cameras</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Alerts (24h)</CardTitle>
          <Bell className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalAlerts}</div>
           <p className="text-xs text-muted-foreground">
            {isClient && lastAlertTimestamp ? (
              <>Last alert <ClientTime timestamp={lastAlertTimestamp} /></>
            ) : (
              'No alerts in the last 24h'
            )}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">System Status</CardTitle>
          <CheckCircle className="h-4 w-4 text-green-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">Operational</div>
          <p className="text-xs text-muted-foreground">All systems are running smoothly</p>
        </CardContent>
      </Card>
    </div>
  );
}
