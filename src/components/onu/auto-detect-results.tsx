'use client';

import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { useFirestore, FirestorePermissionError, errorEmitter } from '@/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import type { DetectedOnu } from '@/ai/flows/detect-pending-onus';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '../ui/badge';

interface AutoDetectResultsProps {
  detectedOnus: DetectedOnu[];
  onProvisioned: (onuId: string) => void;
}

export function AutoDetectResults({ detectedOnus, onProvisioned }: AutoDetectResultsProps) {
  const [provisioningId, setProvisioningId] = useState<string | null>(null);
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleProvision = async (onu: DetectedOnu) => {
    if (!firestore) return;
    setProvisioningId(onu.id);

    const onuRef = doc(firestore, 'onus', onu.id);
    const updateData = {
      provisionedStatus: 'Provisioned',
      updatedAt: serverTimestamp(),
    };
    
    try {
      await updateDoc(onuRef, updateData);
      toast({
        title: 'ONU Provisioned',
        description: `ONU ${onu.serialNumber} has been successfully provisioned.`,
      });
      onProvisioned(onu.id); // Notify parent to update its state
    } catch (error) {
      const contextualError = new FirestorePermissionError({
        path: onuRef.path,
        operation: 'update',
        requestResourceData: updateData,
      });
      errorEmitter.emit('permission-error', contextualError);
      toast({
        variant: 'destructive',
        title: 'Provisioning Failed',
        description: 'You do not have permission to provision this ONU.',
      });
    } finally {
      setProvisioningId(null);
    }
  };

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
                    onClick={() => handleProvision(onu)}
                    disabled={provisioningId === onu.id}
                  >
                    {provisioningId === onu.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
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
