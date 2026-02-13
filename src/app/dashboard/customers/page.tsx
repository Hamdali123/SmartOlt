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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle, Loader2 } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase, type WithId, useUser, FirestorePermissionError, errorEmitter } from '@/firebase';
import { collection, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import type { Customer } from '@/lib/definitions';
import { CustomerForm } from '@/components/customers/customer-form';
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
import { format } from 'date-fns';

const getStatusBadge = (status: Customer['status']) => {
  switch (status) {
    case 'Active':
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100/80">Active</Badge>;
    case 'Suspended':
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100/80">Suspended</Badge>;
    case 'Deactivated':
      return <Badge variant="destructive">Deactivated</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

type CustomerAction = 'Suspend' | 'Reactivate' | 'Deactivate';

export default function CustomersPage() {
  const [isFormOpen, setFormOpen] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState<WithId<Customer> | null>(null);
  const [customerToDelete, setCustomerToDelete] = useState<WithId<Customer> | null>(null);
  const [actionToConfirm, setActionToConfirm] = useState<{ customer: WithId<Customer>, action: CustomerAction } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const firestore = useFirestore();
  const { role } = useUser();
  const { toast } = useToast();

  const canManage = role === 'Admin' || role === 'Technician';

  const customersQuery = useMemoFirebase(() => {
    if (!firestore || !canManage) return null;
    return collection(firestore, 'customers');
  }, [firestore, canManage]);

  const { data: customers, isLoading } = useCollection<Customer>(customersQuery);
  
  const handleOpenAddForm = () => {
    setCustomerToEdit(null);
    setFormOpen(true);
  };
  
  const handleOpenEditForm = (customer: WithId<Customer>) => {
    setCustomerToEdit(customer);
    setFormOpen(true);
  };

  const handleUpdateStatus = () => {
    if (!firestore || !actionToConfirm) return;
    
    setIsUpdating(true);
    const { customer, action } = actionToConfirm;
    const newStatus = action === 'Reactivate' ? 'Active' : action;
    
    const customerRef = doc(firestore, 'customers', customer.id);
    const updateData = { status: newStatus };

    updateDoc(customerRef, updateData)
      .then(() => {
        toast({
          title: `Customer ${newStatus}`,
          description: `Customer "${customer.name}" has been successfully set to ${newStatus}.`,
        });
        setActionToConfirm(null);
      })
      .catch(() => {
        const contextualError = new FirestorePermissionError({
            path: customerRef.path,
            operation: 'update',
            requestResourceData: updateData,
          });
          errorEmitter.emit('permission-error', contextualError);
        toast({
          variant: 'destructive',
          title: 'Update Failed',
          description: `Failed to update customer status. You may not have permission.`,
        });
      })
      .finally(() => {
        setIsUpdating(false);
      });
  };

  const handleDeleteCustomer = () => {
    if (!firestore || !customerToDelete) return;

    setIsDeleting(true);
    const customerRef = doc(firestore, 'customers', customerToDelete.id);

    deleteDoc(customerRef)
      .then(() => {
        toast({
          title: 'Customer Deleted',
          description: `Customer "${customerToDelete.name}" has been successfully deleted.`,
        });
        setCustomerToDelete(null);
      })
      .catch(() => {
         const contextualError = new FirestorePermissionError({
            path: customerRef.path,
            operation: 'delete',
          });
          errorEmitter.emit('permission-error', contextualError);
        toast({
          variant: 'destructive',
          title: 'Delete Failed',
          description: 'Failed to delete customer. You may not have permission.',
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
              <CardTitle>Customer Management</CardTitle>
              <CardDescription>
                View, add, and manage your customers.
              </CardDescription>
            </div>
            {canManage && (
              <Button size="sm" className="gap-1" onClick={handleOpenAddForm}>
                <PlusCircle className="h-4 w-4" />
                Add Customer
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Package</TableHead>
                <TableHead>Installation Date</TableHead>
                <TableHead>Status</TableHead>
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
                  <TableCell colSpan={5} className="text-center h-24">
                    You do not have permission to view this page.
                  </TableCell>
                </TableRow>
              ) : isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    <div className="flex justify-center items-center p-4">
                      <Loader2 className="h-6 w-6 animate-spin" />
                      <span className="ml-2">Loading Customers...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : customers && customers.length > 0 ? (
                customers.map((customer: WithId<Customer>) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium">
                      <div>{customer.name}</div>
                      <div className="text-xs text-muted-foreground">{customer.pppoeUsername}</div>
                    </TableCell>
                    <TableCell>{customer.internetPackageName || 'N/A'}</TableCell>
                    <TableCell>{customer.installationDate?.toDate ? format(customer.installationDate.toDate(), 'PPP') : 'N/A'}</TableCell>
                    <TableCell>
                      {getStatusBadge(customer.status)}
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
                            <DropdownMenuItem>View Details</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleOpenEditForm(customer)}>Edit</DropdownMenuItem>
                            <DropdownMenuSeparator />
                             {customer.status === 'Active' && (
                              <DropdownMenuItem className="text-yellow-600 focus:text-yellow-700" onClick={() => setActionToConfirm({customer, action: 'Suspend'})}>
                                Suspend
                              </DropdownMenuItem>
                            )}
                            {customer.status === 'Suspended' && (
                              <DropdownMenuItem className="text-green-600 focus:text-green-700" onClick={() => setActionToConfirm({customer, action: 'Reactivate'})}>
                                Reactivate
                              </DropdownMenuItem>
                            )}
                            {customer.status !== 'Deactivated' && <DropdownMenuSeparator />}
                            {role === 'Admin' && (
                              <DropdownMenuItem className="text-destructive focus:text-destructive" disabled={customer.status === 'Deactivated'} onClick={() => setCustomerToDelete(customer)}>
                                Delete
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    No customers found. {canManage && 'Click "Add Customer" to get started.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <Dialog open={isFormOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{customerToEdit ? 'Edit Customer' : 'Add New Customer'}</DialogTitle>
            <DialogDescription>
             {customerToEdit ? 'Update the details for this customer.' : 'Fill in the details below to register a new customer.'}
            </DialogDescription>
          </DialogHeader>
          <CustomerForm onFinished={() => setFormOpen(false)} customer={customerToEdit} />
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!actionToConfirm} onOpenChange={() => setActionToConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will change the status of customer "{actionToConfirm?.customer.name}" to "{actionToConfirm?.action}". 
              This might affect their service access. Are you sure you want to proceed?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleUpdateStatus} disabled={isUpdating}>
              {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isUpdating ? 'Updating...' : `Yes, ${actionToConfirm?.action}`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!customerToDelete} onOpenChange={() => setCustomerToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the customer "{customerToDelete?.name}" and all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCustomer} disabled={isDeleting} className="bg-destructive hover:bg-destructive/90">
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isDeleting ? 'Deleting...' : 'Yes, Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
