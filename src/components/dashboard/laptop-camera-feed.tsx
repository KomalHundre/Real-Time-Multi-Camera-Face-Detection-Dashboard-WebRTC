'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Pause, Play, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cameraSetupAssistance } from '@/ai/flows/camera-setup-assistance';
import { detectFace } from '@/ai/flows/detect-face';
import { cn } from '@/lib/utils';

const DETECTION_INTERVAL = 5000; // 5 seconds

interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface LaptopCameraFeedProps {
  onNewAlert: (details: string) => void;
}

export default function LaptopCameraFeed({ onNewAlert }: LaptopCameraFeedProps) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isDetectingFace, setIsDetectingFace] = useState(false);
  const [boundingBox, setBoundingBox] = useState<BoundingBox | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const startStream = useCallback(async () => {
    setError(null);
    setIsLoading(true);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setIsStreaming(true);
        }
      } else {
        throw new Error('getUserMedia is not supported by this browser.');
      }
    } catch (err) {
      console.error('Error accessing webcam:', err);
      let message = 'Could not access webcam.';
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError') {
          message = 'Webcam access denied. Please allow camera access in your browser settings.';
        } else if (err.name === 'NotFoundError') {
          message = 'No webcam found on this device.';
        }
      }
      setError(message);
      setIsStreaming(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsStreaming(false);
    setIsDetecting(false);
    setBoundingBox(null);
  }, []);

  const handleToggleStream = () => {
    if (isStreaming) {
      stopStream();
    } else {
      startStream();
    }
  };

  const captureFrame = (): string | null => {
    if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) return null;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg');
  };

  const runDetection = useCallback(async () => {
    if (isDetectingFace) return;
    const frame = captureFrame();
    if (!frame) return;

    setIsDetectingFace(true);
    try {
      const result = await detectFace({ photoDataUri: frame });
      if (result.faceDetected) {
        if (result.boundingBox) {
          setBoundingBox(result.boundingBox);
        }
        onNewAlert(result.details);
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
  }, [isDetectingFace, onNewAlert]);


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

  useEffect(() => {
    return () => {
      stopStream();
    };
  }, [stopStream]);

  const handleGetOptimalSettings = async () => {
    toast({
      title: 'AI Assistant',
      description: 'Analyzing optimal camera settings...',
    });
    try {
      const settings = await cameraSetupAssistance();
      toast({
        title: 'AI Recommendation',
        description: `Optimal settings found: ${settings.resolution} at ${settings.fps} FPS.`,
        variant: 'default',
      });
    } catch (e) {
      toast({
        title: 'AI Assistant Error',
        description: 'Could not determine optimal settings.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="font-headline text-lg">Laptop Camera</CardTitle>
          <Badge variant={isStreaming ? 'default' : 'destructive'} className={cn(isStreaming ? 'bg-green-600' : 'bg-red-600', 'text-white')}>
            {isStreaming ? 'LIVE' : 'OFF'}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">Local Device</p>
      </CardHeader>
      <CardContent>
        <div className="relative aspect-video w-full overflow-hidden rounded-md bg-secondary">
          <video ref={videoRef} className="h-full w-full object-cover" playsInline muted />
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <p className="text-white">Starting camera...</p>
            </div>
          )}
          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 p-4 text-center">
              <p className="text-destructive-foreground font-semibold">Camera Error</p>
              <p className="text-sm text-white/80">{error}</p>
            </div>
          )}
          {boundingBox && (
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
              <span className="absolute -top-6 left-0 bg-accent px-1 py-0.5 text-xs text-accent-foreground">Face</span>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-4">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="icon" onClick={handleToggleStream} aria-label={isStreaming ? 'Stop stream' : 'Start stream'}>
              {isStreaming ? <Pause className="h-4 w-4"/> : <Play className="h-4 w-4"/>}
            </Button>
            <div className="flex items-center space-x-2">
              <Switch id="detect-laptop" checked={isDetecting} onCheckedChange={setIsDetecting} disabled={!isStreaming}/>
              <Label htmlFor="detect-laptop" className="text-sm">Face Detect</Label>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleGetOptimalSettings}>
            <Sparkles className="mr-2 h-4 w-4" />
            Optimize
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
