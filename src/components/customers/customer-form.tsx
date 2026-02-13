'use client';

import React, { useEffect } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useFirestore, useCollection, useMemoFirebase, type WithId, useUser } from '@/firebase';
import { addDoc, collection, doc, serverTimestamp, Timestamp, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { AlertCircle, Loader2 } from 'lucide-react';
import type { Customer, InternetPackage } from '@/lib/definitions';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Textarea } from '../ui/textarea';
import { format } from 'date-fns';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';


const customerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  address: z.string().min(1, 'Address is required'),
  contactEmail: z.string().email('Invalid email address'),
  contactPhone: z.string().optional(),
  pppoeUsername: z.string().min(1, 'PPPoE Username is required'),
  pppoePassword: z.string().min(6, 'PPPoE Password must be at least 6 characters').optional().or(z.literal('')),
  internetPackageId: z.string().min(1, 'An internet package is required.'),
  installationDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Installation date is required",
  }),
  linkedAuthId: z.string().optional(),
});

type CustomerFormValues = z.infer<typeof customerSchema>;

interface CustomerFormProps {
  onFinished: () => void;
  customer?: WithId<Customer> | null;
}

export function CustomerForm({ onFinished, customer }: CustomerFormProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const { user } = useUser();
  const isEditMode = !!customer;

  const packagesQuery = useMemoFirebase(() => (firestore ? collection(firestore, 'internetPackages') : null), [firestore]);
  const { data: packages, isLoading: isLoadingPackages } = useCollection<InternetPackage>(packagesQuery);


  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: '',
      address: '',
      contactEmail: '',
      contactPhone: '',
      pppoeUsername: '',
      pppoePassword: '',
      internetPackageId: '',
      installationDate: new Date().toISOString().split('T')[0],
      linkedAuthId: '',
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
        installationDate: customer.installationDate?.toDate ? format(customer.installationDate.toDate(), 'yyyy-MM-dd') : new Date().toISOString().split('T')[0],
        linkedAuthId: customer.linkedAuthId || '',
      });
    } else {
      form.reset({
        name: '',
        address: '',
        contactEmail: '',
        contactPhone: '',
        pppoeUsername: '',
        pppoePassword: '',
        internetPackageId: '',
        installationDate: new Date().toISOString().split('T')[0],
        linkedAuthId: '',
      });
    }
  }, [customer, isEditMode, form, user]);


  const { isSubmitting } = form.formState;

  if (!isEditMode && !isLoadingPackages && (!packages || packages.filter(p => p.isActive).length === 0)) {
     return (
        <div className="space-y-4 text-center">
            <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle className="text-left">No Active Packages Found</AlertTitle>
                <AlertDescription className="text-left">
                    Please add and activate an internet package before registering a new customer.
                </AlertDescription>
            </Alert>
            <Button asChild variant="outline" onClick={onFinished}>
                <Link href="/dashboard/packages">Go to Packages</Link>
            </Button>
        </div>
    )
  }

  const onSubmit = async (values: CustomerFormValues) => {
    if (!firestore) return;
    
    const selectedPackage = packages?.find(p => p.id === values.internetPackageId);

    if (isEditMode && customer) {
      // Update existing customer
      const customerRef = doc(firestore, 'customers', customer.id);
      
      const { pppoePassword, ...restValues } = values;
      const updateData: any = {
        ...restValues,
        internetPackageName: selectedPackage?.name, // Denormalize name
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
        internetPackageName: selectedPackage?.name, // Denormalize name
        status: 'Active' as const,
        installationDate: Timestamp.fromDate(new Date(values.installationDate)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      
      addDoc(collection(firestore, 'customers'), customerData)
        .then((docRef) => {
          updateDoc(docRef, { id: docRef.id });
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
          name="internetPackageId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Internet Package</FormLabel>
              <Select onValueChange={field.onChange} value={field.value} disabled={isLoadingPackages}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={isLoadingPackages ? "Loading packages..." : "Select a package"} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {packages?.filter(p => p.isActive).map(pkg => (
                    <SelectItem key={pkg.id} value={pkg.id}>{pkg.name} ({pkg.speedDownloadMbps}Mbps)</SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
        <FormField
          control={form.control}
          name="linkedAuthId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Linked Auth ID (Optional)</FormLabel>
              <FormControl>
                <Input placeholder="Firebase Auth UID for customer login" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={isSubmitting || isLoadingPackages}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Save Customer')}
          </Button>
        </div>
      </form>
    </Form>
  );
}
