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
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle, Scan, Loader2 } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase, type WithId, useUser } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Onu } from '@/lib/definitions';
import { OnuForm } from '@/components/onu/onu-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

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
  const [isAddDialogOpen, setAddDialogOpen] = useState(false);
  const firestore = useFirestore();
  const { role } = useUser();

  const onusQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'onus');
  }, [firestore]);

  const { data: onus, isLoading } = useCollection<Onu>(onusQuery);

  const canManage = role === 'Admin' || role === 'Technician';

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
                <Button size="sm" variant="outline" className="gap-1">
                  <Scan className="h-4 w-4" />
                  Auto Detect
                </Button>
                <Button size="sm" className="gap-1" onClick={() => setAddDialogOpen(true)}>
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
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">
                    <div className="flex justify-center items-center p-4">
                      <Loader2 className="h-6 w-6 animate-spin" />
                      <span className="ml-2">Loading ONUs...</span>
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && onus && onus.length > 0 ? (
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
                            <DropdownMenuItem>Edit</DropdownMenuItem>
                            <DropdownMenuItem>Bind to Customer</DropdownMenuItem>
                            <DropdownMenuItem>Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                !isLoading && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center">
                      No ONUs found. {canManage && 'Click "Add ONU" to get started.'}
                    </TableCell>
                  </TableRow>
                )
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Dialog open={isAddDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New ONU</DialogTitle>
            <DialogDescription>
              Fill in the details below to register a new ONU.
            </DialogDescription>
          </DialogHeader>
          <OnuForm onFinished={() => setAddDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}