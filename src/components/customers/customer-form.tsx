'use client';

import React, { useEffect } from 'react';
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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useFirestore, type WithId } from '@/firebase';
import { addDoc, collection, doc, serverTimestamp, Timestamp, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import type { Customer } from '@/lib/definitions';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Textarea } from '../ui/textarea';
import { format } from 'date-fns';


const customerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  address: z.string().min(1, 'Address is required'),
  contactEmail: z.string().email('Invalid email address'),
  contactPhone: z.string().optional(),
  pppoeUsername: z.string().min(1, 'PPPoE Username is required'),
  pppoePassword: z.string().min(6, 'PPPoE Password must be at least 6 characters').optional().or(z.literal('')),
  internetPackageId: z.string().min(1, 'Package ID is required'),
  installationDate: z.string().min(1, 'Installation date is required'),
});

type CustomerFormValues = z.infer<typeof customerSchema>;

interface CustomerFormProps {
  onFinished: () => void;
  customer?: WithId<Customer> | null;
}

export function CustomerForm({ onFinished, customer }: CustomerFormProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const isEditMode = !!customer;

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: '',
      address: '',
      contactEmail: '',
      contactPhone: '',
      pppoeUsername: '',
      pppoePassword: '',
      internetPackageId: 'basic-50mb', // Consider making this dynamic
      installationDate: new Date().toISOString().split('T')[0],
    },
  });

  useEffect(() => {
    if (isEditMode && customer) {
      form.reset({
        name: customer.name,
        address: customer.address,
        contactEmail: customer.contactEmail,
        contactPhone: customer.contactPhone || '',
        pppoeUsername: customer.pppoeUsername,
        pppoePassword: '', // Don't pre-fill password for security
        internetPackageId: customer.internetPackageId,
        installationDate: customer.installationDate?.toDate ? format(customer.installationDate.toDate(), 'yyyy-MM-dd') : '',
      });
    } else {
      form.reset({
        name: '',
        address: '',
        contactEmail: '',
        contactPhone: '',
        pppoeUsername: '',
        pppoePassword: '',
        internetPackageId: 'basic-50mb',
        installationDate: new Date().toISOString().split('T')[0],
      });
    }
  }, [customer, isEditMode, form]);


  const { isSubmitting } = form.formState;

  const onSubmit = async (values: CustomerFormValues) => {
    if (!firestore) return;

    if (isEditMode && customer) {
      // Update existing customer
      const customerRef = doc(firestore, 'customers', customer.id);
      
      const { pppoePassword, ...restValues } = values;
      const updateData: any = {
        ...restValues,
        installationDate: Timestamp.fromDate(new Date(values.installationDate)),
        updatedAt: serverTimestamp()
      };

      if (pppoePassword) {
        updateData.pppoePassword = pppoePassword;
      }
      
      updateDoc(customerRef, updateData)
        .then(() => {
          toast({
            title: 'Customer Updated',
            description: `Customer "${values.name}" has been successfully updated.`,
          });
          onFinished();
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
            title: 'Error',
            description: 'Failed to update customer.',
          });
        });

    } else {
      // Create new customer
      const { pppoePassword, ...restValues } = values;
      const customerData = {
        ...restValues,
        pppoePassword,
        status: 'Active',
        installationDate: Timestamp.fromDate(new Date(values.installationDate)),
        createdAt: serverTimestamp(),
      };
      
      addDoc(collection(firestore, 'customers'), customerData)
        .then(() => {
          toast({
            title: 'Customer Added',
            description: `Customer "${values.name}" has been successfully registered.`,
          });
          onFinished();
        })
        .catch((error) => {
          const contextualError = new FirestorePermissionError({
            path: 'customers',
            operation: 'create',
            requestResourceData: customerData,
          });
          errorEmitter.emit('permission-error', contextualError);
          toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to add customer. You may not have the required permissions.',
          });
        });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Address</FormLabel>
              <FormControl>
                <Textarea placeholder="e.g., 123 Main St, Jakarta" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="contactEmail"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="e.g., john.doe@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="pppoeUsername"
          render={({ field }) => (
            <FormItem>
              <FormLabel>PPPoE Username</FormLabel>
              <FormControl>
                <Input placeholder="e.g., john@fiberlink" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="pppoePassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>PPPoE Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder={isEditMode ? 'Leave blank to keep current password' : '••••••••'} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="installationDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Installation Date</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Save Customer')}
          </Button>
        </div>
      </form>
    </Form>
  );
}
