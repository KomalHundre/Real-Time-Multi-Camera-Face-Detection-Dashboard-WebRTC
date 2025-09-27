import CameraTable from '@/components/cameras/camera-table';

export default function CamerasPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold font-headline tracking-tight">Camera Management</h1>
        <p className="text-muted-foreground">
          Add, edit, and manage all of your camera devices.
        </p>
      </div>
      <CameraTable />
    </div>
  );
}
