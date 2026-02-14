'use client';

import { useEffect } from 'react';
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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFirestore, useCollection, useMemoFirebase, type WithId } from '@/firebase';
import { addDoc, collection, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { AlertCircle, Loader2 } from 'lucide-react';
import type { Onu, Olt } from '@/lib/definitions';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

const onuSchema = z.object({
  serialNumber: z.string().min(1, 'Serial number is required'),
  macAddress: z.string().regex(/^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/, 'Invalid MAC address'),
  oltId: z.string().min(1, 'OLT is required'),
});

type OnuFormValues = z.infer<typeof onuSchema>;

interface OnuFormProps {
  onFinished: (serialNumber?: string) => void;
  onu?: WithId<Onu> | null;
  prefillData?: Partial<Onu> | null;
}

export function OnuForm({ onFinished, onu, prefillData }: OnuFormProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const isEditMode = !!onu;

  const oltsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'olts') : null, [firestore]);
  const { data: olts, isLoading: isLoadingOlts } = useCollection<Olt>(oltsQuery);

  const form = useForm<OnuFormValues>({
    resolver: zodResolver(onuSchema),
    defaultValues: {
      serialNumber: '',
      macAddress: '',
      oltId: '',
    },
  });

   useEffect(() => {
    if (isEditMode && onu) {
      form.reset({
        serialNumber: onu.serialNumber,
        macAddress: onu.macAddress,
        oltId: onu.oltId,
      });
    } else if (prefillData) {
      form.reset({
        serialNumber: prefillData.serialNumber || '',
        macAddress: prefillData.macAddress || '',
        oltId: prefillData.oltId || '',
      });
    }
     else {
      form.reset({
        serialNumber: '',
        macAddress: '',
        oltId: '',
      });
    }
  }, [onu, isEditMode, prefillData, form]);


  const { isSubmitting } = form.formState;

  if (!isEditMode && !isLoadingOlts && (!olts || olts.length === 0)) {
    return (
        <div className="space-y-4 text-center">
            <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle className="text-left">No OLTs Found</AlertTitle>
                <AlertDescription className="text-left">
                    You must register an OLT before you can add an ONU.
                </AlertDescription>
            </Alert>
            <Button asChild variant="outline" onClick={() => onFinished()}>
                <Link href="/dashboard/olt">Go to OLT Management</Link>
            </Button>
        </div>
    )
  }

  const onSubmit = async (values: OnuFormValues) => {
    if (!firestore) return;

    if (isEditMode && onu) {
       const onuRef = doc(firestore, 'onus', onu.id);
       const updateData = { ...values, updatedAt: serverTimestamp() };

       updateDoc(onuRef, updateData)
        .then(() => {
          toast({
            title: 'ONU Updated',
            description: `ONU "${values.serialNumber}" has been successfully updated.`,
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
            description: 'Failed to update ONU.',
          });
        });
    } else {
      const onuData: Omit<Onu, 'id'> & { createdAt: any, updatedAt?: any } = {
        ...values,
        status: 'Offline',
        provisionedStatus: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      
      addDoc(collection(firestore, 'onus'), onuData)
        .then((docRef) => {
          updateDoc(docRef, { id: docRef.id });
          toast({
            title: 'ONU Added',
            description: `ONU "${values.serialNumber}" has been successfully registered.`,
          });
          onFinished(values.serialNumber);
        })
        .catch((error) => {
          const contextualError = new FirestorePermissionError({
            path: 'onus',
            operation: 'create',
            requestResourceData: onuData,
          });

          errorEmitter.emit('permission-error', contextualError);
          
          toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to add ONU. You may not have the required permissions.',
          });
        });
      }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="serialNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Serial Number</FormLabel>
              <FormControl>
                <Input placeholder="e.g., HWTC12345678" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="macAddress"
          render={({ field }) => (
            <FormItem>
              <FormLabel>MAC Address</FormLabel>
              <FormControl>
                <Input placeholder="e.g., AA:BB:CC:DD:EE:FF" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="oltId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Connected OLT</FormLabel>
              <Select onValueChange={field.onChange} value={field.value} disabled={isLoadingOlts}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={isLoadingOlts ? "Loading OLTs..." : "Select an OLT"} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {olts?.map(olt => (
                    <SelectItem key={olt.id} value={olt.id}>{olt.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Save ONU')}
          </Button>
        </div>
      </form>
    </Form>
  );
}
