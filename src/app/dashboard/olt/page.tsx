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
import { MoreHorizontal, PlusCircle, Loader2, Link as LinkIcon } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase, type WithId, useUser, FirestorePermissionError, errorEmitter } from '@/firebase';
import { collection, doc, deleteDoc } from 'firebase/firestore';
import type { Olt } from '@/lib/definitions';
import { OltForm } from '@/components/olt/olt-form';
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
import { testOltConnectionAction } from '@/app/actions';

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
  const [isFormOpen, setFormOpen] = useState(false);
  const [oltToEdit, setOltToEdit] = useState<WithId<Olt> | null>(null);
  const [oltToDelete, setOltToDelete] = useState<WithId<Olt> | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [testingOltId, setTestingOltId] = useState<string | null>(null);

  const firestore = useFirestore();
  const { role } = useUser();
  const { toast } = useToast();

  const canManage = role === 'Admin' || role === 'Technician';

  const oltsQuery = useMemoFirebase(() => {
    if (!firestore || !canManage) return null;
    return collection(firestore, 'olts');
  }, [firestore, canManage]);

  const { data: olts, isLoading } = useCollection<Olt>(oltsQuery);

  const handleOpenAddForm = () => {
    setOltToEdit(null);
    setFormOpen(true);
  };

  const handleOpenEditForm = (olt: WithId<Olt>) => {
    setOltToEdit(olt);
    setFormOpen(true);
  };

  const handleTestConnection = async (olt: WithId<Olt>) => {
    setTestingOltId(olt.id);
    const result = await testOltConnectionAction(olt.id);
    setTestingOltId(null);
    
    if (result.data?.success) {
      toast({
        title: 'Connection Successful',
        description: result.data.message,
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Connection Failed',
        description: result.data?.message || result.errorMessage,
      });
    }
  };

  const handleDeleteOlt = () => {
    if (!firestore || !oltToDelete) return;

    setIsDeleting(true);
    const oltRef = doc(firestore, 'olts', oltToDelete.id);

    deleteDoc(oltRef)
      .then(() => {
        toast({
          title: 'OLT Deleted',
          description: `OLT "${oltToDelete.name}" has been successfully deleted.`,
        });
        setOltToDelete(null);
      })
      .catch(() => {
         const contextualError = new FirestorePermissionError({
            path: oltRef.path,
            operation: 'delete',
          });
          errorEmitter.emit('permission-error', contextualError);
        toast({
          variant: 'destructive',
          title: 'Delete Failed',
          description: 'Failed to delete OLT. You may not have permission.',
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
              <CardTitle>OLT Management</CardTitle>
              <CardDescription>
                Manage your Optical Line Terminals.
              </CardDescription>
            </div>
            {canManage && (
              <Button size="sm" className="gap-1" onClick={handleOpenAddForm}>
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
                      <span className="ml-2">Loading OLTs...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : olts && olts.length > 0 ? (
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
                            <DropdownMenuItem onClick={() => handleOpenEditForm(olt)}>Edit</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleTestConnection(olt)} disabled={!!testingOltId}>
                               {testingOltId === olt.id ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Testing...
                                </>
                              ) : (
                                <>
                                   <LinkIcon className="mr-2 h-4 w-4" />
                                   Test Connection
                                </>
                              )}
                            </DropdownMenuItem>
                            {role === 'Admin' && <DropdownMenuSeparator />}
                            {role === 'Admin' && <DropdownMenuItem className="text-destructive" onClick={() => setOltToDelete(olt)}>Delete</DropdownMenuItem>}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">
                    No OLTs found. {canManage && 'Click "Add OLT" to get started.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <Dialog open={isFormOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{oltToEdit ? 'Edit OLT' : 'Add New OLT'}</DialogTitle>
            <DialogDescription>
             {oltToEdit ? 'Update the details for this OLT.' : 'Fill in the details below to register a new OLT.'}
            </DialogDescription>
          </DialogHeader>
          <OltForm onFinished={() => setFormOpen(false)} olt={oltToEdit} />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!oltToDelete} onOpenChange={() => setOltToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the OLT "{oltToDelete?.name}" and may affect related ONUs.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteOlt} disabled={isDeleting} className="bg-destructive hover:bg-destructive/90">
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isDeleting ? 'Deleting...' : 'Yes, Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
