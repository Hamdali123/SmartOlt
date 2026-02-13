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
import { MoreHorizontal, FileDown, PlusCircle, Loader2 } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase, type WithId, useUser, FirestorePermissionError, errorEmitter } from '@/firebase';
import { collection, query, where, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import type { Invoice } from '@/lib/definitions';
import { format } from 'date-fns';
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

function getStatusBadge(status: 'Paid' | 'Unpaid' | 'Overdue') {
  switch (status) {
    case 'Paid':
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100/80">Paid</Badge>;
    case 'Unpaid':
      return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100/80">Unpaid</Badge>;
    case 'Overdue':
      return <Badge variant="destructive">Overdue</Badge>;
  }
}

export default function BillingPage() {
  const [invoiceToUpdate, setInvoiceToUpdate] = useState<WithId<Invoice> | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  
  const firestore = useFirestore();
  const { user, role } = useUser();
  const { toast } = useToast();

  const invoicesQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    
    const invoicesCollection = collection(firestore, 'invoices');
    if (role === 'Customer') {
      // Customers can only see their own invoices
      return query(invoicesCollection, where('customerLinkedAuthId', '==', user.uid));
    }
    // Admins and Technicians see all invoices
    return invoicesCollection;

  }, [firestore, user, role]);

  const { data: invoices, isLoading } = useCollection<Invoice>(invoicesQuery);

  const canManage = role === 'Admin';
  
  const handleMarkAsPaid = () => {
    if (!firestore || !invoiceToUpdate) return;

    setIsUpdating(true);
    const invoiceRef = doc(firestore, 'invoices', invoiceToUpdate.id);
    const updateData = {
      status: 'Paid',
      paidDate: serverTimestamp(),
    };

    updateDoc(invoiceRef, updateData)
      .then(() => {
        toast({
          title: 'Payment Recorded',
          description: `Invoice #${invoiceToUpdate.invoiceNumber} has been marked as paid.`,
        });
        setInvoiceToUpdate(null);
      })
      .catch(() => {
        const contextualError = new FirestorePermissionError({
          path: invoiceRef.path,
          operation: 'update',
          requestResourceData: updateData,
        });
        errorEmitter.emit('permission-error', contextualError);
        toast({
          variant: 'destructive',
          title: 'Update Failed',
          description: 'Failed to update invoice. You may not have permission.',
        });
      })
      .finally(() => {
        setIsUpdating(false);
      });
  };


  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Billing & Invoices</CardTitle>
              <CardDescription>
                Manage invoices and track payments.
              </CardDescription>
            </div>
            {canManage && (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="gap-1">
                  <FileDown className="h-4 w-4" />
                  Export PDF
                </Button>
                <Button size="sm" className="gap-1">
                  <PlusCircle className="h-4 w-4" />
                  Generate Invoice
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center">
                      <div className="flex justify-center items-center p-4">
                        <Loader2 className="h-6 w-6 animate-spin" />
                        <span className="ml-2">Loading Invoices...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading && invoices && invoices.length > 0 ? (
                  invoices.map((invoice: WithId<Invoice>) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">{invoice.customerName || invoice.customerId}</TableCell>
                      <TableCell>
                        {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(invoice.amount)}
                      </TableCell>
                      <TableCell>{invoice.dueDate?.toDate ? format(invoice.dueDate.toDate(), 'PPP') : 'N/A'}</TableCell>
                      <TableCell>
                        {getStatusBadge(invoice.status as any)}
                      </TableCell>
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
                            {canManage && (
                              <DropdownMenuItem
                                disabled={invoice.status === 'Paid'}
                                onClick={() => setInvoiceToUpdate(invoice)}
                              >
                                Mark as Paid
                              </DropdownMenuItem>
                            )}
                            {canManage && <DropdownMenuItem>Send Reminder</DropdownMenuItem>}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  !isLoading && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">
                        No invoices found.
                      </TableCell>
                    </TableRow>
                  )
                )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AlertDialog open={!!invoiceToUpdate} onOpenChange={() => setInvoiceToUpdate(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Payment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to mark invoice #{invoiceToUpdate?.invoiceNumber} for "{invoiceToUpdate?.customerName}" as paid? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleMarkAsPaid} disabled={isUpdating}>
              {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isUpdating ? 'Updating...' : `Yes, Mark as Paid`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
