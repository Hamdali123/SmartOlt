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
import { useFirestore, useCollection, useMemoFirebase, type WithId, useUser } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Invoice } from '@/lib/definitions';
import { format } from 'date-fns';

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
  const firestore = useFirestore();
  const { user, role } = useUser();

  const invoicesQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    
    const invoicesCollection = collection(firestore, 'invoices');
    if (role === 'Customer') {
      // Customers can only see their own invoices
      return query(invoicesCollection, where('customerLinkedAuthId', '==', user.uid));
    }
    // Admins see all invoices
    return invoicesCollection;

  }, [firestore, user, role]);

  const { data: invoices, isLoading } = useCollection<Invoice>(invoicesQuery);

  const canManage = role === 'Admin';

  return (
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
                          {canManage && <DropdownMenuItem>Mark as Paid</DropdownMenuItem>}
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
  );
}