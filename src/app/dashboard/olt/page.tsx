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
import { MoreHorizontal, PlusCircle, Loader2 } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase, type WithId, useUser } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Olt } from '@/lib/definitions';
import { OltForm } from '@/components/olt/olt-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

const getStatusBadge = (status: Olt['status']) => {
  switch (status) {
    case 'Online':
      return <Badge className="bg-green-500 text-white hover:bg-green-600">Online</Badge>;
    case 'Offline':
      return <Badge variant="destructive">Offline</Badge>;
    case 'Warning':
      return <Badge className="bg-yellow-500 text-white hover:bg-yellow-600">Warning</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

export default function OltPage() {
  const [isAddDialogOpen, setAddDialogOpen] = useState(false);
  const firestore = useFirestore();
  const { role } = useUser();

  const oltsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'olts');
  }, [firestore]);

  const { data: olts, isLoading } = useCollection<Olt>(oltsQuery);

  const canManage = role === 'Admin' || role === 'Technician';

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>OLT Management</CardTitle>
              <CardDescription>
                Manage your Optical Line Terminals.
              </CardDescription>
            </div>
            {canManage && (
              <Button size="sm" className="gap-1" onClick={() => setAddDialogOpen(true)}>
                <PlusCircle className="h-4 w-4" />
                Add OLT
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Brand</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Location</TableHead>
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
                      <span className="ml-2">Loading OLTs...</span>
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && olts && olts.length > 0 ? (
                olts.map((olt: WithId<Olt>) => (
                  <TableRow key={olt.id}>
                    <TableCell className="font-medium">{olt.name}</TableCell>
                    <TableCell>{olt.ipAddress}</TableCell>
                    <TableCell>{olt.brand}</TableCell>
                    <TableCell>{getStatusBadge(olt.status)}</TableCell>
                    <TableCell>{olt.location || 'N/A'}</TableCell>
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
                            {role === 'Admin' && <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>}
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
                      No OLTs found. {canManage && 'Click "Add OLT" to get started.'}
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
            <DialogTitle>Add New OLT</DialogTitle>
            <DialogDescription>
              Fill in the details below to register a new OLT.
            </DialogDescription>
          </DialogHeader>
          <OltForm onFinished={() => setAddDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}