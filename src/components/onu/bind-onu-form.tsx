'use client';

import React from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFirestore, useCollection, useMemoFirebase, type WithId } from '@/firebase';
import { doc, serverTimestamp, updateDoc, collection } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { AlertCircle, Loader2 } from 'lucide-react';
import type { Onu, Customer } from '@/lib/definitions';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

const bindSchema = z.object({
  customerId: z.string().min(1, 'Customer is required'),
});

type BindFormValues = z.infer<typeof bindSchema>;

interface BindOnuFormProps {
  onFinished: () => void;
  onu: WithId<Onu>;
}

export function BindOnuForm({ onFinished, onu }: BindOnuFormProps) {
  const firestore = useFirestore();
  const { toast } = useToast();

  const customersQuery = useMemoFirebase(() => (firestore ? collection(firestore, 'customers') : null), [firestore]);
  const { data: customers, isLoading: isLoadingCustomers } = useCollection<Customer>(customersQuery);

  const form = useForm<BindFormValues>({
    resolver: zodResolver(bindSchema),
    defaultValues: {
      customerId: '',
    },
  });

  const { isSubmitting } = form.formState;

  if (!isLoadingCustomers && (!customers || customers.filter(c => c.status === 'Active').length === 0)) {
    return (
        <div className="space-y-4 text-center">
            <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle className="text-left">No Active Customers Found</AlertTitle>
                <AlertDescription className="text-left">
                    There are no active customers to bind to this ONU. Please add a customer first.
                </AlertDescription>
            </Alert>
            <Button asChild variant="outline" onClick={onFinished}>
                <Link href="/dashboard/customers">Go to Customers</Link>
            </Button>
        </div>
    )
  }

  const onSubmit = async (values: BindFormValues) => {
    if (!firestore || !customers) return;

    const selectedCustomer = customers.find(c => c.id === values.customerId);
    if (!selectedCustomer) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Selected customer not found.',
      });
      return;
    }

    const onuRef = doc(firestore, 'onus', onu.id);
    const updateData = {
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      customerLinkedAuthId: selectedCustomer.linkedAuthId || null,
      updatedAt: serverTimestamp(),
    };

    updateDoc(onuRef, updateData)
      .then(() => {
        toast({
          title: 'ONU Bound to Customer',
          description: `ONU "${onu.serialNumber}" has been successfully bound to ${selectedCustomer.name}.`,
        });
        onFinished();
      })
      .catch(() => {
        const contextualError = new FirestorePermissionError({
          path: onuRef.path,
          operation: 'update',
          requestResourceData: updateData,
        });
        errorEmitter.emit('permission-error', contextualError);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to bind ONU. You may not have permission.',
        });
      });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="customerId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Select Customer</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoadingCustomers}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={isLoadingCustomers ? "Loading Customers..." : "Select a customer to bind"} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {customers?.filter(c => !c.status || c.status === 'Active').map(customer => (
                    <SelectItem key={customer.id} value={customer.id}>{customer.name} ({customer.pppoeUsername})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? 'Binding...' : 'Bind ONU'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
