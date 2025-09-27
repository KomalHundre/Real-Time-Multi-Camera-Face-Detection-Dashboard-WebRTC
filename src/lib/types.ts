export type Camera = {
  id: string;
  name: string;
  location: string;
  rtspUrl: string;
  isStreaming: boolean;
  isDetecting: boolean;
  fps: number;
  videoUrl?: string;
};

export type Alert = {
  id: string;
  timestamp: string;
  cameraId: string;
  cameraName: string;
  imageUrl: string;
  details: string;
};

export type User = {
  name: string;
  email: string;
  avatar: string;
};
