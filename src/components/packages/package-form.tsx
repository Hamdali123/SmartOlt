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
import { Switch } from '@/components/ui/switch';
import { useFirestore, type WithId } from '@/firebase';
import { addDoc, collection, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import type { InternetPackage } from '@/lib/definitions';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Textarea } from '../ui/textarea';

const packageSchema = z.object({
  name: z.string().min(1, 'Package name is required'),
  speedDownloadMbps: z.coerce.number().min(1, 'Download speed is required'),
  speedUploadMbps: z.coerce.number().min(1, 'Upload speed is required'),
  price: z.coerce.number().min(0, 'Price is required'),
  description: z.string().optional(),
  pppoeProfileName: z.string().optional(),
  isActive: z.boolean().default(true),
});

type PackageFormValues = z.infer<typeof packageSchema>;

interface PackageFormProps {
  onFinished: () => void;
  pkg?: WithId<InternetPackage> | null;
}

export function PackageForm({ onFinished, pkg }: PackageFormProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const isEditMode = !!pkg;

  const form = useForm<PackageFormValues>({
    resolver: zodResolver(packageSchema),
    defaultValues: {
      name: '',
      speedDownloadMbps: 0,
      speedUploadMbps: 0,
      price: 0,
      description: '',
      pppoeProfileName: '',
      isActive: true,
    },
  });

  useEffect(() => {
    if (isEditMode && pkg) {
      form.reset(pkg);
    } else {
        form.reset({
            name: '',
            speedDownloadMbps: 0,
            speedUploadMbps: 0,
            price: 0,
            description: '',
            pppoeProfileName: '',
            isActive: true,
        });
    }
  }, [pkg, isEditMode, form]);

  const { isSubmitting } = form.formState;

  const onSubmit = async (values: PackageFormValues) => {
    if (!firestore) return;
    
    if (isEditMode && pkg) {
        // Update existing Package
        const packageRef = doc(firestore, 'internetPackages', pkg.id);
        const updateData = { ...values, updatedAt: serverTimestamp() };

        updateDoc(packageRef, updateData)
            .then(() => {
                toast({
                    title: 'Package Updated',
                    description: `Package "${values.name}" has been successfully updated.`,
                });
                onFinished();
            })
            .catch(() => {
                const contextualError = new FirestorePermissionError({
                    path: packageRef.path,
                    operation: 'update',
                    requestResourceData: updateData,
                });
                errorEmitter.emit('permission-error', contextualError);
                toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: 'Failed to update package.',
                });
            });

    } else {
        // Create new Package
        const packageData = { ...values, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
        
        addDoc(collection(firestore, 'internetPackages'), packageData)
        .then((docRef) => {
            // Also update the document with its own ID
            updateDoc(docRef, { id: docRef.id });
            toast({
                title: 'Package Added',
                description: `Package "${values.name}" has been successfully created.`,
            });
            onFinished();
        })
        .catch((error) => {
            const contextualError = new FirestorePermissionError({
                path: 'internetPackages',
                operation: 'create',
                requestResourceData: packageData,
            });
            errorEmitter.emit('permission-error', contextualError);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Failed to add package. You may not have the required permissions.',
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
              <FormLabel>Package Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., FiberLink Basic 20Mbps" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="speedDownloadMbps"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Download (Mbps)</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="20" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="speedUploadMbps"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Upload (Mbps)</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="10" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price (IDR)</FormLabel>
              <FormControl>
                <Input type="number" placeholder="250000" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="pppoeProfileName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>PPPoE Profile Name (Optional)</FormLabel>
              <FormControl>
                <Input placeholder="e.g., profile-20mbps" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description (Optional)</FormLabel>
              <FormControl>
                <Textarea placeholder="Describe the package benefits or features." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
              <div className="space-y-0.5">
                <FormLabel>Active</FormLabel>
                <p className="text-sm text-muted-foreground">
                    Is this package available for new customers?
                </p>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />
        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Save Package')}
          </Button>
        </div>
      </form>
    </Form>
  );
}
