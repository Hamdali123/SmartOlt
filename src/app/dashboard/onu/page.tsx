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
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle, Scan, Loader2 } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase, type WithId, useUser, FirestorePermissionError, errorEmitter } from '@/firebase';
import { collection, doc, deleteDoc } from 'firebase/firestore';
import type { Onu } from '@/lib/definitions';
import { OnuForm } from '@/components/onu/onu-form';
import { BindOnuForm } from '@/components/onu/bind-onu-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { detectPendingOnusAction } from '@/app/actions';
import type { DetectedOnu } from '@/ai/flows/detect-pending-onus';
import { AutoDetectResults } from '@/components/onu/auto-detect-results';

const getStatusBadge = (status: Onu['status']) => {
  switch (status) {
    case 'Online':
      return <Badge className="bg-green-500 text-white hover:bg-green-600">Online</Badge>;
    case 'Offline':
      return <Badge variant="destructive">Offline</Badge>;
    case 'Alert':
      return <Badge className="bg-yellow-500 text-white hover:bg-yellow-600">Alert</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

export default function OnuPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isBindFormOpen, setIsBindFormOpen] = useState(false);
  const [onuToEdit, setOnuToEdit] = useState<WithId<Onu> | null>(null);
  const [onuToDelete, setOnuToDelete] = useState<WithId<Onu> | null>(null);
  const [onuToBind, setOnuToBind] = useState<WithId<Onu> | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // New state for auto-detection
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectedOnus, setDetectedOnus] = useState<DetectedOnu[]>([]);
  const [isDetectDialogOpen, setIsDetectDialogOpen] = useState(false);
  const [prefillOnuData, setPrefillOnuData] = useState<Partial<Onu> | null>(null);
  
  const firestore = useFirestore();
  const { role } = useUser();
  const { toast } = useToast();

  const canManage = role === 'Admin' || role === 'Technician';

  const onusQuery = useMemoFirebase(() => {
    if (!firestore || !canManage) return null;
    return collection(firestore, 'onus');
  }, [firestore, canManage]);

  const { data: onus, isLoading } = useCollection<Onu>(onusQuery);

  const handleAutoDetect = async () => {
    setIsDetecting(true);
    const result = await detectPendingOnusAction();
    setIsDetecting(false);

    if (result.errorMessage) {
      toast({
        variant: 'destructive',
        title: 'Auto-Detect Failed',
        description: result.errorMessage,
      });
    } else if (result.data) {
      setDetectedOnus(result.data);
      setIsDetectDialogOpen(true);
    }
  };

  const handleStartProvisioning = (detected: DetectedOnu) => {
    setOnuToEdit(null); // Ensure we are in "add" mode
    setPrefillOnuData({
      serialNumber: detected.serialNumber,
      macAddress: detected.macAddress,
      oltId: detected.oltId,
    });
    setIsDetectDialogOpen(false);
    setIsFormOpen(true);
  };
  
  const handleFormFinished = (provisionedSerialNumber?: string) => {
      setIsFormOpen(false);
      setPrefillOnuData(null); // Clear prefill data
      if (provisionedSerialNumber) {
          // Remove the newly provisioned ONU from the detected list
          setDetectedOnus(current => current.filter(d => d.serialNumber !== provisionedSerialNumber));
      }
  }


  const handleOpenAddForm = () => {
    setOnuToEdit(null);
    setPrefillOnuData(null);
    setIsFormOpen(true);
  };
  
  const handleOpenEditForm = (onu: WithId<Onu>) => {
    setOnuToEdit(onu);
    setPrefillOnuData(null);
    setIsFormOpen(true);
  };

  const handleOpenBindForm = (onu: WithId<Onu>) => {
    setOnuToBind(onu);
    setIsBindFormOpen(true);
  };

  const handleDeleteOnu = () => {
    if (!firestore || !onuToDelete) return;

    setIsDeleting(true);
    const onuRef = doc(firestore, 'onus', onuToDelete.id);

    deleteDoc(onuRef)
      .then(() => {
        toast({
          title: 'ONU Deleted',
          description: `ONU "${onuToDelete.serialNumber}" has been successfully deleted.`,
        });
        setOnuToDelete(null);
      })
      .catch(() => {
         const contextualError = new FirestorePermissionError({
            path: onuRef.path,
            operation: 'delete',
          });
          errorEmitter.emit('permission-error', contextualError);
        toast({
          variant: 'destructive',
          title: 'Delete Failed',
          description: 'Failed to delete ONU. You may not have permission.',
        });
      })
      .finally(() => {
        setIsDeleting(false);
      });
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>ONU Management</CardTitle>
              <CardDescription>
                Manage Optical Network Units across your infrastructure.
              </CardDescription>
            </div>
            {canManage && (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="gap-1" onClick={handleAutoDetect} disabled={isDetecting}>
                  {isDetecting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Scan className="h-4 w-4" />}
                  {isDetecting ? 'Scanning...' : 'Auto Detect'}
                </Button>
                <Button size="sm" className="gap-1" onClick={handleOpenAddForm}>
                  <PlusCircle className="h-4 w-4" />
                  Add ONU
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Serial Number</TableHead>
                <TableHead>MAC Address</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>RX/TX Power</TableHead>
                {canManage && (
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {!canManage ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center h-24">
                    You do not have permission to view this page.
                  </TableCell>
                </TableRow>
              ) : isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">
                    <div className="flex justify-center items-center p-4">
                      <Loader2 className="h-6 w-6 animate-spin" />
                      <span className="ml-2">Loading ONUs...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : onus && onus.length > 0 ? (
                onus.map((onu: WithId<Onu>) => (
                  <TableRow key={onu.id}>
                    <TableCell className="font-medium">{onu.serialNumber}</TableCell>
                    <TableCell>{onu.macAddress}</TableCell>
                    <TableCell>{onu.customerName || 'Unassigned'}</TableCell>
                    <TableCell>{getStatusBadge(onu.status)}</TableCell>
                    <TableCell>
                      {onu.rxPower ?? 'N/A'} / {onu.txPower ?? 'N/A'} dBm
                    </TableCell>
                    {canManage && (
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
                            <DropdownMenuItem onClick={() => handleOpenEditForm(onu)}>Edit</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleOpenBindForm(onu)} disabled={!!onu.customerId}>
                              Bind to Customer
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive" onClick={() => setOnuToDelete(onu)}>Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">
                    No ONUs found. {canManage && 'Click "Add ONU" to get started.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {/* Add/Edit ONU Dialog */}
      <Dialog open={isFormOpen} onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) {
              setPrefillOnuData(null);
          }
      }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{onuToEdit ? 'Edit ONU' : 'Add New ONU'}</DialogTitle>
            <DialogDescription>
              {prefillOnuData 
                ? 'Confirm details for the detected ONU.' 
                : (onuToEdit ? 'Update the details for this ONU.' : 'Fill in the details below to register a new ONU.')}
            </DialogDescription>
          </DialogHeader>
          <OnuForm onFinished={handleFormFinished} onu={onuToEdit} prefillData={prefillOnuData} />
        </DialogContent>
      </Dialog>
      
      {/* Bind ONU Dialog */}
      <Dialog open={isBindFormOpen} onOpenChange={setIsBindFormOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Bind ONU to Customer</DialogTitle>
            <DialogDescription>
              Select a customer to assign to ONU "{onuToBind?.serialNumber}".
            </DialogDescription>
          </DialogHeader>
          {onuToBind && <BindOnuForm onFinished={() => setIsBindFormOpen(false)} onu={onuToBind} />}
        </DialogContent>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!onuToDelete} onOpenChange={() => setOnuToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the ONU "{onuToDelete?.serialNumber}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteOnu} disabled={isDeleting} className="bg-destructive hover:bg-destructive/90">
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isDeleting ? 'Deleting...' : 'Yes, Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* New Auto-Detect Dialog */}
      <Dialog open={isDetectDialogOpen} onOpenChange={setIsDetectDialogOpen}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Detected Unprovisioned ONUs</DialogTitle>
            <DialogDescription>
              The following ONUs were detected as pending. You can provision them here.
            </DialogDescription>
          </DialogHeader>
          <AutoDetectResults detectedOnus={detectedOnus} onProvision={handleStartProvisioning} />
        </DialogContent>
      </Dialog>
    </>
  );
}
