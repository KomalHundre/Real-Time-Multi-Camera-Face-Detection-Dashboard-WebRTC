import { Camera, Alert, User } from './types';
import { PlaceHolderImages } from './placeholder-images';

const now = new Date();

export const mockCameras: Camera[] = [
  {
    id: 'CAM-001',
    name: 'Lobby Main',
    location: 'Main Lobby',
    rtspUrl: 'rtsp://192.168.1.101/stream1',
    isStreaming: true,
    isDetecting: true,
    fps: 24,
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
  },
  {
    id: 'CAM-002',
    name: 'Entrance',
    location: 'North Entrance',
    rtspUrl: 'rtsp://192.168.1.102/stream1',
    isStreaming: true,
    isDetecting: false,
    fps: 30,
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
  },
  {
    id: 'CAM-003',
    name: 'Parking Lot A',
    location: 'Parking A',
    rtspUrl: 'rtsp://192.168.1.103/stream1',
    isStreaming: false,
    isDetecting: true,
    fps: 15,
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
  },
  {
    id: 'CAM-004',
    name: 'Server Room',
    location: 'Data Center',
    rtspUrl: 'rtsp://192.168.1.104/stream1',
    isStreaming: true,
    isDetecting: true,
    fps: 20,
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
  },
];

export const mockAlerts: Alert[] = [
  {
    id: 'ALERT-01',
    timestamp: new Date(now.getTime() - 2 * 60 * 1000).toISOString(),
    cameraId: 'CAM-001',
    cameraName: 'Lobby Main',
    imageUrl: PlaceHolderImages.find(img => img.id === 'cam1')?.imageUrl || '',
    details: 'Unrecognized face detected near main desk.',
  },
  {
    id: 'ALERT-02',
    timestamp: new Date(now.getTime() - 5 * 60 * 1000).toISOString(),
    cameraId: 'CAM-004',
    cameraName: 'Server Room',
    imageUrl: PlaceHolderImages.find(img => img.id === 'cam4')?.imageUrl || '',
    details: 'Multiple faces detected after hours.',
  },
  {
    id: 'ALERT-03',
    timestamp: new Date(now.getTime() - 15 * 60 * 1000).toISOString(),
    cameraId: 'CAM-002',
    cameraName: 'Entrance',
    imageUrl: PlaceHolderImages.find(img => img.id === 'cam2')?.imageUrl || '',
    details: 'Face detected, identity unconfirmed.',
  },
  {
    id: 'ALERT-04',
    timestamp: new Date(now.getTime() - 32 * 60 * 1000).toISOString(),
    cameraId: 'CAM-001',
    cameraName: 'Lobby Main',
    imageUrl: PlaceHolderImages.find(img => img.id === 'cam1')?.imageUrl || '',
    details: 'Face detected.',
  },
  {
    id: 'ALERT-05',
    timestamp: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(),
    cameraId: 'CAM-003',
    cameraName: 'Parking Lot A',
    imageUrl: PlaceHolderImages.find(img => img.id === 'cam3')?.imageUrl || '',
    details: 'Motion detected, no face visible.',
  },
   {
    id: 'ALERT-06',
    timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
    cameraId: 'CAM-001',
    cameraName: 'Lobby Main',
    imageUrl: PlaceHolderImages.find(img => img.id === 'cam1')?.imageUrl || '',
    details: 'Face detected.',
  },
];

export const mockUser: User = {
  name: 'Admin User',
  email: 'admin@skylark.com',
  avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026704d',
};
