'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { mockAlerts, mockCameras } from '@/lib/data';
import type { Alert } from '@/lib/types';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';

const ALERTS_PER_PAGE = 5;

// A client component to render the timestamp safely after hydration
function SafeTimestamp({ timestamp }: { timestamp: string }) {
    const [formattedTimestamp, setFormattedTimestamp] = useState('');
  
    useEffect(() => {
      setFormattedTimestamp(format(new Date(timestamp), 'MMM d, yyyy HH:mm:ss'));
    }, [timestamp]);
  
    // Render a placeholder or nothing on the server and initial client render
    if (!formattedTimestamp) {
      return null;
    }
  
    return <>{formattedTimestamp}</>;
}


export default function AlertsTable() {
  const [alerts] = useState<Alert[]>(mockAlerts);
  const [filteredAlerts, setFilteredAlerts] = useState<Alert[]>(alerts);
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({
    camera: 'all',
    search: '',
  });

  const totalPages = Math.ceil(filteredAlerts.length / ALERTS_PER_PAGE);
  const paginatedAlerts = filteredAlerts.slice(
    (currentPage - 1) * ALERTS_PER_PAGE,
    currentPage * ALERTS_PER_PAGE
  );

  const handleFilterChange = (key: 'camera' | 'search', value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    filterData(newFilters);
    setCurrentPage(1);
  };

  const filterData = (currentFilters: typeof filters) => {
    let tempAlerts = alerts;

    if (currentFilters.camera !== 'all') {
      tempAlerts = tempAlerts.filter(a => a.cameraId === currentFilters.camera);
    }
    if (currentFilters.search) {
      tempAlerts = tempAlerts.filter(a =>
        a.details.toLowerCase().includes(currentFilters.search.toLowerCase()) ||
        a.cameraName.toLowerCase().includes(currentFilters.search.toLowerCase())
      );
    }

    setFilteredAlerts(tempAlerts);
  };

  const handlePageChange = (page: number) => {
    if (page > 0 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Alert Log</CardTitle>
        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center">
          <Input
            placeholder="Search details or camera..."
            className="max-w-sm"
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
          <Select
            value={filters.camera}
            onValueChange={(value) => handleFilterChange('camera', value)}
          >
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filter by camera" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Cameras</SelectItem>
              {mockCameras.map(cam => (
                <SelectItem key={cam.id} value={cam.id}>{cam.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Camera</TableHead>
                <TableHead>Details</TableHead>
                <TableHead className="text-right">Image</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedAlerts.length > 0 ? (
                paginatedAlerts.map((alert) => (
                  <TableRow key={alert.id}>
                    <TableCell className="min-w-[150px]">
                        <SafeTimestamp timestamp={alert.timestamp} />
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{alert.cameraName}</div>
                      <div className="text-sm text-muted-foreground">{alert.cameraId}</div>
                    </TableCell>
                    <TableCell className="min-w-[250px]">{alert.details}</TableCell>
                    <TableCell className="text-right">
                      <Image
                        src={alert.imageUrl}
                        alt="Alert thumbnail"
                        width={80}
                        height={60}
                        className="ml-auto aspect-video rounded-md object-cover"
                      />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    No alerts found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      {totalPages > 1 && (
         <CardFooter>
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious href="#" onClick={(e) => { e.preventDefault(); handlePageChange(currentPage - 1); }} />
                </PaginationItem>
                {[...Array(totalPages)].map((_, i) => (
                  <PaginationItem key={i}>
                    <PaginationLink href="#" isActive={i + 1 === currentPage} onClick={(e) => { e.preventDefault(); handlePageChange(i + 1); }}>
                      {i + 1}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                 {totalPages > 5 && <PaginationItem><PaginationEllipsis /></PaginationItem>}
                <PaginationItem>
                  <PaginationNext href="#" onClick={(e) => { e.preventDefault(); handlePageChange(currentPage + 1); }}/>
                </PaginationItem>
              </PaginationContent>
            </Pagination>
        </CardFooter>
      )}
    </Card>
  );
}
