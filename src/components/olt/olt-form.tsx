'use client';

import { useEffect } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFirestore, type WithId } from '@/firebase';
import { addDoc, collection, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import type { Olt } from '@/lib/definitions';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const oltSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  ipAddress: z.string().ip({ version: 'v4', message: 'Invalid IP address' }),
  snmpCommunity: z.string().min(1, 'SNMP Community is required'),
  brand: z.enum(['Huawei', 'ZTE', 'Fiberhome', 'Other']),
  status: z.enum(['Online', 'Offline', 'Warning']),
  location: z.string().optional(),
});

type OltFormValues = z.infer<typeof oltSchema>;

interface OltFormProps {
  onFinished: () => void;
  olt?: WithId<Olt> | null;
}

export function OltForm({ onFinished, olt }: OltFormProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const isEditMode = !!olt;

  const form = useForm<OltFormValues>({
    resolver: zodResolver(oltSchema),
    defaultValues: {
      name: '',
      ipAddress: '',
      snmpCommunity: 'public',
      brand: 'Huawei',
      status: 'Online',
      location: '',
    },
  });

  useEffect(() => {
    if (isEditMode && olt) {
      form.reset(olt);
    } else {
        form.reset({
            name: '',
            ipAddress: '',
            snmpCommunity: 'public',
            brand: 'Huawei',
            status: 'Online',
            location: '',
        });
    }
  }, [olt, isEditMode, form]);

  const { isSubmitting } = form.formState;

  const onSubmit = async (values: OltFormValues) => {
    if (!firestore) return;
    
    if (isEditMode && olt) {
        // Update existing OLT
        const oltRef = doc(firestore, 'olts', olt.id);
        const updateData = { ...values, updatedAt: serverTimestamp() };

        updateDoc(oltRef, updateData)
            .then(() => {
                toast({
                    title: 'OLT Updated',
                    description: `OLT "${values.name}" has been successfully updated.`,
                });
                onFinished();
            })
            .catch(() => {
                const contextualError = new FirestorePermissionError({
                    path: oltRef.path,
                    operation: 'update',
                    requestResourceData: updateData,
                });
                errorEmitter.emit('permission-error', contextualError);
                toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: 'Failed to update OLT.',
                });
            });

    } else {
        // Create new OLT
        const oltData = { ...values, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
        
        addDoc(collection(firestore, 'olts'), oltData)
        .then((docRef) => {
            // Also update the document with its own ID
            updateDoc(docRef, { id: docRef.id });
            toast({
            title: 'OLT Added',
            description: `OLT "${values.name}" has been successfully registered.`,
            });
            onFinished();
        })
        .catch((error) => {
            const contextualError = new FirestorePermissionError({
            path: 'olts',
            operation: 'create',
            requestResourceData: oltData,
            });
            errorEmitter.emit('permission-error', contextualError);
            toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to add OLT. You may not have the required permissions.',
            });
        });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>OLT Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., OLT-JKT-01" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="ipAddress"
          render={({ field }) => (
            <FormItem>
              <FormLabel>IP Address</FormLabel>
              <FormControl>
                <Input placeholder="e.g., 192.168.1.1" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="snmpCommunity"
          render={({ field }) => (
            <FormItem>
              <FormLabel>SNMP Community</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="brand"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Brand</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a brand" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Huawei">Huawei</SelectItem>
                  <SelectItem value="ZTE">ZTE</SelectItem>
                  <SelectItem value="Fiberhome">Fiberhome</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Initial Status</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Online">Online</SelectItem>
                  <SelectItem value="Offline">Offline</SelectItem>
                  <SelectItem value="Warning">Warning</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Data Center A" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Save OLT')}
          </Button>
        </div>
      </form>
    </Form>
  );
}
