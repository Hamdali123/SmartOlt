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
};

export type Onu = {
  id: string;
  serialNumber: string;
  macAddress: string;
  oltId: string;
  customerId?: string; // Can be unassigned
  customerName?: string; // Denormalized for display
  status: 'Online' | 'Offline' | 'Alert';
  provisionedStatus: 'Pending' | 'Provisioned' | 'Failed';
  rxPower?: number;
  txPower?: number;
  createdAt: Timestamp;
};

export type Customer = {
  id:string;
  name: string;
  address: string;
  contactEmail: string;
  contactPhone?: string;
  internetPackageId: string;
  status: 'Active' | 'Suspended' | 'Deactivated';
  pppoeUsername: string;
  pppoePassword?: string;
  installationDate: any; // For Firestore timestamp compatibility
  linkedAuthId?: string;
  createdAt: Timestamp;
};

export type Invoice = {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName?: string; // Denormalized for display
  amount: number;
  dueDate: any;
  status: 'Paid' | 'Unpaid' | 'Overdue';
  paidDate?: any;
};

export type ActivityLog = {
  id: string;
  user: string;
  action: string;
  timestamp: string;
  details: string;
};

export type InternetPackage = {
  id: string;
  name: string;
  speedDownloadMbps: number;
  speedUploadMbps: number;
  price: number;
  isActive: boolean;
  pppoeProfileName?: string;
};