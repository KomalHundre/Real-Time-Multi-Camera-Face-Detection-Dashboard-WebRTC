'use client';

import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Camera } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { useEffect, useRef, useState, useCallback } from 'react';
import { detectFace } from '@/ai/flows/detect-face';

const DETECTION_INTERVAL = 5000; // 5 seconds

interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface CameraFeedProps {
  camera: Camera;
  onToggleStreaming: (id: string, isStreaming: boolean) => void;
  onToggleDetection: (id: string, isDetecting: boolean) => void;
  onNewAlert: (cameraId: string, cameraName: string, details: string, imageUrl: string) => void;
}

export default function CameraFeed({ camera, onToggleStreaming, onToggleDetection, onNewAlert }: CameraFeedProps) {
  const { id, name, location, isStreaming, isDetecting, fps, videoUrl } = camera;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isDetectingFace, setIsDetectingFace] = useState(false);
  const [boundingBox, setBoundingBox] = useState<BoundingBox | null>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const placeholder = PlaceHolderImages.find(p => p.id.toLowerCase().includes(name.split(' ')[0].toLowerCase()));

  useEffect(() => {
    const videoElement = videoRef.current;
    if (videoElement) {
      if (isStreaming && videoUrl) {
        if (videoElement.src !== videoUrl) {
          videoElement.src = videoUrl;
          videoElement.load();
        }
        videoElement.play().catch(error => console.error("Video play failed:", error));
      } else {
        if (!videoElement.paused) {
          videoElement.pause();
        }
        if (videoElement.src) {
          videoElement.removeAttribute('src'); 
          videoElement.src = '';
          videoElement.load();
        }
      }
    }
  }, [isStreaming, videoUrl]);
  
  const captureFrame = (): string | null => {
    const video = videoRef.current;
    if (!video || video.readyState < 2 || video.paused || video.ended) return null;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg');
  };

  const runDetection = useCallback(async () => {
    if (isDetectingFace || !videoRef.current || videoRef.current.paused) {
      setBoundingBox(null);
      return;
    };
    const frame = captureFrame();
    if (!frame) return;

    setIsDetectingFace(true);
    try {
      const result = await detectFace({ photoDataUri: frame });
      if (result.faceDetected) {
        if (result.boundingBox) {
          setBoundingBox(result.boundingBox);
        }
        onNewAlert(id, name, result.details, frame);
        setTimeout(() => setBoundingBox(null), 2000);
      } else {
        setBoundingBox(null);
      }
    } catch (e) {
      console.error('Face detection error:', e);
      setBoundingBox(null);
    } finally {
      setIsDetectingFace(false);
    }
  }, [id, name, isDetectingFace, onNewAlert]);

  useEffect(() => {
    if (isStreaming && isDetecting) {
      detectionIntervalRef.current = setInterval(runDetection, DETECTION_INTERVAL);
    } else {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
        detectionIntervalRef.current = null;
      }
       setBoundingBox(null);
    }

    return () => {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
    };
  }, [isStreaming, isDetecting, runDetection]);


  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="font-headline text-lg">{name}</CardTitle>
          <Badge variant={isStreaming ? 'default' : 'destructive'} className={cn(
            isStreaming ? 'bg-green-600' : 'bg-red-600',
            'text-white'
          )}>
            {isStreaming ? 'LIVE' : 'OFFLINE'}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">{location}</p>
      </CardHeader>
      <CardContent>
        <div className="relative aspect-video w-full overflow-hidden rounded-md bg-secondary">
          <video
            ref={videoRef}
            loop
            muted
            playsInline
            crossOrigin="anonymous"
            className="h-full w-full object-cover"
          />
        
          {!isStreaming && placeholder && (
             <Image
              src={placeholder.imageUrl}
              alt={`View from ${name}`}
              fill
              className="object-cover"
              data-ai-hint={placeholder.imageHint}
              priority
            />
          )}

          {!isStreaming && (
             <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <p className="text-white">Stream is offline</p>
            </div>
          )}

          {isStreaming && boundingBox && (
            <div 
                className="absolute rounded-sm border-2 border-accent"
                style={{
                    left: `${boundingBox.x}%`,
                    top: `${boundingBox.y}%`,
                    width: `${boundingBox.width}%`,
                    height: `${boundingBox.height}%`,
                }}
                aria-label="Face detection bounding box"
            >
              <span className="absolute -top-6 left-0 bg-accent px-1 py-0.5 text-xs text-accent-foreground">Person</span>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-4">
        <div className="flex items-center justify-between w-full">
            <div className="flex items-center space-x-2">
                <Button variant="outline" size="icon" onClick={() => onToggleStreaming(id, !isStreaming)} aria-label={isStreaming ? 'Stop stream' : 'Start stream'}>
                    {isStreaming ? <Pause className="h-4 w-4"/> : <Play className="h-4 w-4"/>}
                </Button>
                <div className="flex items-center space-x-2">
                    <Switch id={`detect-${id}`} checked={isDetecting} onCheckedChange={(checked) => onToggleDetection(id, checked)} disabled={!isStreaming}/>
                    <Label htmlFor={`detect-${id}`} className="text-sm">Face Detect</Label>
                </div>
            </div>
            <div className="text-right">
                <p className="text-sm font-medium">{isStreaming ? fps : '--'} FPS</p>
                <p className="text-xs text-muted-foreground">Real-time</p>
            </div>
        </div>
      </CardFooter>
    </Card>
  );
}
