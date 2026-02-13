export type Olt = {
  id: string;
  name: string;
  ipAddress: string;
  brand: 'Huawei' | 'ZTE' | 'Fiberhome' | 'Other';
  status: 'Online' | 'Offline' | 'Warning';
  snmpCommunity: string;
  location?: string;
};

export type Onu = {
  id: string;
  serialNumber: string;
  macAddress: string;
  oltId: string;
  customer: string;
  status: 'Online' | 'Offline';
  rxPower: number;
  txPower: number;
};

export type Customer = {
  id: string;
  name: string;
  address: string;
  package: string;
  price: number;
  status: 'Active' | 'Suspended';
  pppoeUser: string;
};

export type Invoice = {
  id: string;
  customerName: string;
  amount: number;
  dueDate: string;
  status: 'Paid' | 'Unpaid' | 'Overdue';
  paidDate?: string;
};

export type ActivityLog = {
  id: string;
  user: string;
  action: string;
  timestamp: string;
  details: string;
};
