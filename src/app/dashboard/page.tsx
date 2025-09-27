'use client';

import { useState } from 'react';
import DashboardStats from '@/components/dashboard/dashboard-stats';
import CameraFeed from '@/components/dashboard/camera-feed';
import LaptopCameraFeed from '@/components/dashboard/laptop-camera-feed';
import RecentAlerts from '@/components/dashboard/recent-alerts';
import { mockCameras as initialMockCameras, mockAlerts as initialMockAlerts } from '@/lib/data';
import type { Camera, Alert } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function DashboardPage() {
  const [cameras, setCameras] = useState<Camera[]>(initialMockCameras);
  const [alerts, setAlerts] = useState<Alert[]>(initialMockAlerts);

  const handleCameraToggle = (id: string, isStreaming: boolean) => {
    setCameras(prevCameras => 
      prevCameras.map(c => 
        c.id === id ? { ...c, isStreaming } : c
      )
    );
  };
  
  const handleCameraDetectionToggle = (id: string, isDetecting: boolean) => {
    setCameras(prevCameras =>
      prevCameras.map(c => 
        c.id === id ? { ...c, isDetecting } : c
      )
    );
  };

  const handleNewAlert = (cameraId: string, cameraName: string, details: string, imageUrl: string) => {
    const newAlert: Alert = {
        id: `ALERT-${cameraId}-${Date.now()}`,
        timestamp: new Date().toISOString(),
        cameraId: cameraId,
        cameraName: cameraName,
        details,
        imageUrl: imageUrl,
    };
    setAlerts(prevAlerts => [newAlert, ...prevAlerts]);
  };

  const handleNewLaptopAlert = (details: string) => {
    handleNewAlert('LAPTOP-001', 'Laptop Camera', details, PlaceHolderImages.find(p => p.id === 'cam1')?.imageUrl || '');
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold font-headline tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, here's your security overview.</p>
      </div>

      <DashboardStats cameras={cameras} alerts={alerts} />

      <section>
        <h2 className="text-2xl font-semibold font-headline mb-4">Live Feeds</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <LaptopCameraFeed onNewAlert={handleNewLaptopAlert} />
          {cameras.map((camera) => (
            <CameraFeed 
              key={camera.id} 
              camera={camera} 
              onToggleStreaming={handleCameraToggle}
              onToggleDetection={handleCameraDetectionToggle}
              onNewAlert={handleNewAlert}
            />
          ))}
        </div>
      </section>
      
      <section>
        <h2 className="text-2xl font-semibold font-headline mb-4">Recent Alerts</h2>
        <RecentAlerts alerts={alerts} />
      </section>
    </div>
  );
}
