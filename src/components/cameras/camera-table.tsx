'use client';

import { useState } from 'react';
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
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { mockCameras } from '@/lib/data';
import type { Camera } from '@/lib/types';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';

export default function CameraTable() {
  const [cameras, setCameras] = useState<Camera[]>(mockCameras);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCamera, setEditingCamera] = useState<Camera | null>(null);
  const { toast } = useToast();

  const handleEdit = (camera: Camera) => {
    setEditingCamera(camera);
    setIsFormOpen(true);
  };
  
  const handleAdd = () => {
    setEditingCamera(null);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    setCameras(cameras.filter(c => c.id !== id));
    toast({ title: "Camera Deleted", description: `Camera ${id} has been removed.` });
  };
  
  const handleToggleStreaming = (id: string, isStreaming: boolean) => {
    setCameras(cameras.map(c => c.id === id ? { ...c, isStreaming } : c));
  };

  const handleToggleDetection = (id: string, isDetecting: boolean) => {
    setCameras(cameras.map(c => c.id === id ? { ...c, isDetecting } : c));
  };
  
  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const cameraData = Object.fromEntries(formData.entries()) as Omit<Camera, 'id' | 'isStreaming' | 'isDetecting' | 'fps'> & { fps: string };

    if (editingCamera) {
      // Edit existing camera
      setCameras(cameras.map(c => c.id === editingCamera.id ? { ...editingCamera, ...cameraData, fps: parseInt(cameraData.fps) } : c));
      toast({ title: "Camera Updated", description: `Details for ${editingCamera.name} have been saved.` });
    } else {
      // Add new camera
      const newCamera: Camera = {
        id: `CAM-${String(cameras.length + 1).padStart(3, '0')}`,
        name: cameraData.name,
        location: cameraData.location,
        rtspUrl: cameraData.rtspUrl,
        isStreaming: false,
        isDetecting: false,
        fps: parseInt(cameraData.fps) || 24,
      };
      setCameras([...cameras, newCamera]);
      toast({ title: "Camera Added", description: `${newCamera.name} has been successfully added.` });
    }
    
    setIsFormOpen(false);
    setEditingCamera(null);
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Camera Devices</CardTitle>
          <Button onClick={handleAdd} size="sm" variant="outline">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Camera
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Status</TableHead>
                <TableHead>Camera</TableHead>
                <TableHead className="hidden md:table-cell">Location</TableHead>
                <TableHead className="hidden lg:table-cell">RTSP URL</TableHead>
                <TableHead>Face Detect</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cameras.map((camera) => (
                <TableRow key={camera.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                          id={`streaming-${camera.id}`}
                          checked={camera.isStreaming}
                          onCheckedChange={(checked) => handleToggleStreaming(camera.id, checked)}
                          aria-label="Toggle Streaming"
                      />
                      <Badge variant="outline" className={cn(camera.isStreaming ? 'text-green-500 border-green-500' : 'text-muted-foreground')}>
                        {camera.isStreaming ? 'ON' : 'OFF'}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{camera.name}</TableCell>
                  <TableCell className="hidden md:table-cell">{camera.location}</TableCell>
                  <TableCell className="hidden lg:table-cell font-mono text-xs">{camera.rtspUrl}</TableCell>
                  <TableCell>
                    <Switch
                      id={`detecting-${camera.id}`}
                      checked={camera.isDetecting}
                      onCheckedChange={(checked) => handleToggleDetection(camera.id, checked)}
                      disabled={!camera.isStreaming}
                      aria-label="Toggle Face Detection"
                    />
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleEdit(camera)}>Edit</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(camera.id)} className="text-destructive focus:text-destructive">Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCamera ? 'Edit Camera' : 'Add New Camera'}</DialogTitle>
            <DialogDescription>
              {editingCamera ? 'Update the details for this camera.' : 'Fill in the details for the new camera.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Camera Name</Label>
              <Input id="name" name="name" defaultValue={editingCamera?.name} placeholder="e.g., Lobby Main" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" name="location" defaultValue={editingCamera?.location} placeholder="e.g., Main Lobby" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rtspUrl">RTSP URL</Label>
              <Input id="rtspUrl" name="rtspUrl" defaultValue={editingCamera?.rtspUrl} placeholder="rtsp://..." required />
            </div>
             <div className="space-y-2">
              <Label htmlFor="fps">FPS</Label>
              <Input id="fps" name="fps" type="number" defaultValue={editingCamera?.fps || 24} required />
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit">{editingCamera ? 'Save Changes' : 'Add Camera'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
