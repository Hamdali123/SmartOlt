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
import { useFirestore, useCollection, useMemoFirebase, type WithId, useUser, FirestorePermissionError, errorEmitter } from '@/firebase';
import { collection, doc, deleteDoc } from 'firebase/firestore';
import type { InternetPackage } from '@/lib/definitions';
import { PackageForm } from '@/components/packages/package-form';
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

const getStatusBadge = (isActive: boolean) => {
  return isActive ? (
    <Badge className="bg-green-100 text-green-800 hover:bg-green-100/80">Active</Badge>
  ) : (
    <Badge variant="secondary">Inactive</Badge>
  );
};

export default function PackagesPage() {
  const [isFormOpen, setFormOpen] = useState(false);
  const [packageToEdit, setPackageToEdit] = useState<WithId<InternetPackage> | null>(null);
  const [packageToDelete, setPackageToDelete] = useState<WithId<InternetPackage> | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const firestore = useFirestore();
  const { role } = useUser();
  const { toast } = useToast();

  const packagesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'internetPackages');
  }, [firestore]);

  const { data: packages, isLoading } = useCollection<InternetPackage>(packagesQuery);

  const canManage = role === 'Admin';

  const handleOpenAddForm = () => {
    setPackageToEdit(null);
    setFormOpen(true);
  };

  const handleOpenEditForm = (pkg: WithId<InternetPackage>) => {
    setPackageToEdit(pkg);
    setFormOpen(true);
  };

  const handleDeletePackage = () => {
    if (!firestore || !packageToDelete) return;

    setIsDeleting(true);
    const packageRef = doc(firestore, 'internetPackages', packageToDelete.id);

    deleteDoc(packageRef)
      .then(() => {
        toast({
          title: 'Package Deleted',
          description: `Package "${packageToDelete.name}" has been successfully deleted.`,
        });
        setPackageToDelete(null);
      })
      .catch(() => {
         const contextualError = new FirestorePermissionError({
            path: packageRef.path,
            operation: 'delete',
          });
          errorEmitter.emit('permission-error', contextualError);
        toast({
          variant: 'destructive',
          title: 'Delete Failed',
          description: 'Failed to delete package. You may not have permission.',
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
              <CardTitle>Internet Packages</CardTitle>
              <CardDescription>
                Manage the internet service packages offered to customers.
              </CardDescription>
            </div>
            {canManage && (
              <Button size="sm" className="gap-1" onClick={handleOpenAddForm}>
                <PlusCircle className="h-4 w-4" />
                Add Package
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Package Name</TableHead>
                <TableHead>Download/Upload</TableHead>
                <TableHead>Price</TableHead>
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
                      <span className="ml-2">Loading Packages...</span>
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && packages && packages.length > 0 ? (
                packages.map((pkg: WithId<InternetPackage>) => (
                  <TableRow key={pkg.id}>
                    <TableCell className="font-medium">{pkg.name}</TableCell>
                    <TableCell>{pkg.speedDownloadMbps} / {pkg.speedUploadMbps} Mbps</TableCell>
                    <TableCell>
                      {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(pkg.price)}
                    </TableCell>
                    <TableCell>{getStatusBadge(pkg.isActive)}</TableCell>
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
                            <DropdownMenuItem onClick={() => handleOpenEditForm(pkg)}>Edit</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => setPackageToDelete(pkg)}>Delete</DropdownMenuItem>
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
                      No packages found. {canManage && 'Click "Add Package" to get started.'}
                    </TableCell>
                  </TableRow>
                )
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <Dialog open={isFormOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{packageToEdit ? 'Edit Package' : 'Add New Package'}</DialogTitle>
            <DialogDescription>
             {packageToEdit ? 'Update the details for this package.' : 'Fill in the details for a new internet package.'}
            </DialogDescription>
          </DialogHeader>
          <PackageForm onFinished={() => setFormOpen(false)} pkg={packageToEdit} />
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!packageToDelete} onOpenChange={() => setPackageToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the package "{packageToDelete?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePackage} disabled={isDeleting} className="bg-destructive hover:bg-destructive/90">
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isDeleting ? 'Deleting...' : 'Yes, Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
