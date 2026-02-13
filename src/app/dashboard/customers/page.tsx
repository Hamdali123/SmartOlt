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
import type { Customer } from '@/lib/definitions';
import { CustomerForm } from '@/components/customers/customer-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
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

export default function CustomersPage() {
  const [isAddDialogOpen, setAddDialogOpen] = useState(false);
  const firestore = useFirestore();
  const { role } = useUser();

  const customersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'customers');
  }, [firestore]);

  const { data: customers, isLoading } = useCollection<Customer>(customersQuery);

  const canManage = role === 'Admin' || role === 'Technician';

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
              <Button size="sm" className="gap-1" onClick={() => setAddDialogOpen(true)}>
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
                <TableHead>PPPoE User</TableHead>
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
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    <div className="flex justify-center items-center p-4">
                      <Loader2 className="h-6 w-6 animate-spin" />
                      <span className="ml-2">Loading Customers...</span>
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && customers && customers.length > 0 ? (
                customers.map((customer: WithId<Customer>) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium">{customer.name}</TableCell>
                    <TableCell>{customer.pppoeUsername}</TableCell>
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
                            <DropdownMenuItem>Edit</DropdownMenuItem>
                            <DropdownMenuItem>View Payments</DropdownMenuItem>
                            <DropdownMenuItem className='text-destructive'>Suspend</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                !isLoading && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center">
                      No customers found. {canManage && 'Click "Add Customer" to get started.'}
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
            <DialogTitle>Add New Customer</DialogTitle>
            <DialogDescription>
              Fill in the details below to register a new customer.
            </DialogDescription>
          </DialogHeader>
          <CustomerForm onFinished={() => setAddDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}