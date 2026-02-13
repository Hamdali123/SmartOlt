'use client';

import type { Timestamp } from 'firebase/firestore';

export type Olt = {
  id: string;
  name: string;
  ipAddress: string;
  brand: 'Huawei' | 'ZTE' | 'Fiberhome' | 'Other';
  status: 'Online' | 'Offline' | 'Warning';
  snmpCommunity: string;
  location?: string;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
};

export type Onu = {
  id:string;
  serialNumber: string;
  macAddress: string;
  oltId: string;
  customerId?: string; // Can be unassigned
  customerName?: string; // Denormalized for display
  customerLinkedAuthId?: string; // Denormalized for security rules
  status: 'Online' | 'Offline' | 'Alert';
  provisionedStatus: 'Pending' | 'Provisioned' | 'Failed';
  rxPower?: number;
  txPower?: number;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
};

export type Customer = {
  id:string;
  name: string;
  address: string;
  contactEmail: string;
  contactPhone?: string;
  internetPackageId: string;
  internetPackageName?: string; // Denormalized for display
  status: 'Active' | 'Suspended' | 'Deactivated';
  pppoeUsername: string;
  pppoePassword?: string;
  installationDate: Timestamp;
  linkedAuthId?: string;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
};

export type Invoice = {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName?: string; // Denormalized for display
  customerLinkedAuthId?: string; // Denormalized for security rules
  amount: number;
  dueDate: Timestamp;
  status: 'Paid' | 'Unpaid' | 'Overdue';
  paidDate?: Timestamp;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
};

// This type now matches the Firestore entity for easier mapping
export type ActivityLog = {
  id: string;
  userId?: string;
  userName?: string; // Denormalized for display
  action: string;
  entityType: string;
  entityId: string;
  timestamp: Timestamp;
  details?: string;
};

export type InternetPackage = {
  id: string;
  name: string;
  speedDownloadMbps: number;
  speedUploadMbps: number;
  price: number;
  description?: string;
  isActive: boolean;
  pppoeProfileName?: string;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
};
