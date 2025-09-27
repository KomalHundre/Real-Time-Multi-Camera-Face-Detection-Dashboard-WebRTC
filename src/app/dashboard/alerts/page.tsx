import AlertsTable from '@/components/alerts/alerts-table';

export default function AlertsPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold font-headline tracking-tight">Alerts</h1>
        <p className="text-muted-foreground">
          Review, filter, and manage all face detection alerts.
        </p>
      </div>
      <AlertsTable />
    </div>
  );
}
