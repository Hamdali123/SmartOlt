'use client';

import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import type { DetectedOnu } from '@/ai/flows/detect-pending-onus';
import { Badge } from '../ui/badge';

interface AutoDetectResultsProps {
  detectedOnus: DetectedOnu[];
  onProvision: (onu: DetectedOnu) => void;
}

export function AutoDetectResults({ detectedOnus, onProvision }: AutoDetectResultsProps) {
  if (detectedOnus.length === 0) {
    return <p className="text-center text-muted-foreground p-8">No unprovisioned ONUs found.</p>;
  }

  return (
    <div className="max-h-[60vh] overflow-y-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Serial Number</TableHead>
              <TableHead>MAC Address</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {detectedOnus.map((onu) => (
              <TableRow key={onu.id}>
                <TableCell className="font-medium">{onu.serialNumber}</TableCell>
                <TableCell>{onu.macAddress}</TableCell>
                <TableCell><Badge variant="secondary">{onu.status}</Badge></TableCell>
                <TableCell className="text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onProvision(onu)}
                  >
                    Provision
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
    </div>
  );
}
