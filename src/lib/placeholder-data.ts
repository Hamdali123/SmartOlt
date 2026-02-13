import type { Olt, Onu, Customer, Invoice, ActivityLog } from './definitions';

export const mockOlts: Olt[] = [
  { id: 'olt-01', name: 'OLT-JKT-01', ip: '192.168.1.1', brand: 'Huawei', status: 'Online', snmp: 'public' },
  { id: 'olt-02', name: 'OLT-BDG-01', ip: '192.168.2.1', brand: 'ZTE', status: 'Online', snmp: 'public' },
  { id: 'olt-03', name: 'OLT-SBY-01', ip: '192.168.3.1', brand: 'Fiberhome', status: 'Offline', snmp: 'public' },
  { id: 'olt-04', name: 'OLT-JKT-02', ip: '192.168.1.2', brand: 'Huawei', status: 'Online', snmp: 'public' },
];

export const mockOnus: Onu[] = [
  { id: 'onu-01', serialNumber: 'HWTC12345678', macAddress: 'AA:BB:CC:DD:EE:FF', oltId: 'olt-01', customer: 'John Doe', status: 'Online', rxPower: -21.5, txPower: 2.3 },
  { id: 'onu-02', serialNumber: 'ZTEG87654321', macAddress: '11:22:33:44:55:66', oltId: 'olt-02', customer: 'Jane Smith', status: 'Online', rxPower: -19.8, txPower: 2.1 },
  { id: 'onu-03', serialNumber: 'FHTT11223344', macAddress: '77:88:99:AA:BB:CC', oltId: 'olt-03', customer: 'Peter Jones', status: 'Offline', rxPower: -99, txPower: -99 },
  { id: 'onu-04', serialNumber: 'HWTC87654321', macAddress: 'DD:EE:FF:AA:BB:CC', oltId: 'olt-01', customer: 'Mary Jane', status: 'Online', rxPower: -24.1, txPower: 2.5 },
  { id: 'onu-05', serialNumber: 'ZTEG12345678', macAddress: 'CC:DD:EE:FF:11:22', oltId: 'olt-02', customer: 'Chris Green', status: 'Offline', rxPower: -99, txPower: -99 },
];

export const mockCustomers: Customer[] = [
  { id: 'cust-01', name: 'John Doe', address: '123 Main St, Jakarta', package: '50 Mbps', price: 350000, status: 'Active', pppoeUser: 'john@fiberlink' },
  { id: 'cust-02', name: 'Jane Smith', address: '456 Oak Ave, Bandung', package: '100 Mbps', price: 550000, status: 'Active', pppoeUser: 'jane@fiberlink' },
  { id: 'cust-03', name: 'Peter Jones', address: '789 Pine Ln, Surabaya', package: '20 Mbps', price: 250000, status: 'Suspended', pppoeUser: 'peter@fiberlink' },
  { id: 'cust-04', name: 'Mary Jane', address: '321 Elm St, Jakarta', package: '50 Mbps', price: 350000, status: 'Active', pppoeUser: 'mary@fiberlink' },
];

export const mockInvoices: Invoice[] = [
  { id: 'inv-01', customerName: 'John Doe', amount: 350000, dueDate: '2024-08-05', status: 'Paid', paidDate: '2024-07-28' },
  { id: 'inv-02', customerName: 'Jane Smith', amount: 550000, dueDate: '2024-08-10', status: 'Unpaid' },
  { id: 'inv-03', customerName: 'Peter Jones', amount: 250000, dueDate: '2024-07-15', status: 'Overdue' },
  { id: 'inv-04', customerName: 'Mary Jane', amount: 350000, dueDate: '2024-08-05', status: 'Unpaid' },
];

export const mockActivityLogs: ActivityLog[] = [
  { id: 'log-01', user: 'Admin', action: 'CREATE_OLT', timestamp: '2024-07-31 10:00:00', details: 'Added new OLT: OLT-JKT-02' },
  { id: 'log-02', user: 'Technician A', action: 'UPDATE_ONU', timestamp: '2024-07-31 09:45:12', details: 'Binded ONU HWTC12345678 to John Doe' },
  { id: 'log-03', user: 'System', action: 'SUSPEND_CUSTOMER', timestamp: '2024-07-31 08:00:00', details: 'Auto-suspended Peter Jones due to late payment' },
  { id: 'log-04', user: 'Admin', action: 'LOGIN', timestamp: '2024-07-31 07:55:03', details: 'Admin logged in successfully' },
  { id: 'log-05', user: 'Technician B', action: 'PROVISION_ONU', timestamp: '2024-07-30 15:20:45', details: 'Auto-provisioned new ONU ZTEG12345678' },
];


export const mockChartData = [
  { date: '2024-07-25', download: 4000, upload: 2400 },
  { date: '2024-07-26', download: 3000, upload: 1398 },
  { date: '2024-07-27', download: 2000, upload: 9800 },
  { date: '2024-07-28', download: 2780, upload: 3908 },
  { date: '2024-07-29', download: 1890, upload: 4800 },
  { date: '2024-07-30', download: 2390, upload: 3800 },
  { date: '2024-07-31', download: 3490, upload: 4300 },
];

export const totalOlts = mockOlts.length;
export const totalOnus = mockOnus.length;
export const totalCustomers = mockCustomers.length;
export const activeOnus = mockOnus.filter(onu => onu.status === 'Online').length;
export const offlineOnus = mockOnus.filter(onu => onu.status === 'Offline').length;
