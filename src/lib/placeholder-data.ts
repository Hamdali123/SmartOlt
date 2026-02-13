import type { ActivityLog } from './definitions';

// Mock data is being phased out in favor of live Firestore data.
// These arrays are now empty or will be replaced by live data.

export const mockOlts: any[] = [];
export const mockOnus: any[] = [];
export const mockCustomers: any[] = [];
export const mockInvoices: any[] = [];

// This will be replaced with live data as well.
export const mockActivityLogs: ActivityLog[] = [
  { id: 'log-01', user: 'Admin', action: 'LOGIN', timestamp: '2024-07-31 07:55:03', details: 'Admin logged in.' },
  { id: 'log-02', user: 'System', action: 'TASK_EXEC', timestamp: '2024-07-31 08:00:00', details: 'Auto-billing cycle completed.' },
  { id: 'log-03', user: 'Technician', action: 'PROVISION_ONU', timestamp: '2024-07-30 15:20:45', details: 'ONU provisioned for new customer.' },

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

// These are now replaced by live data on the dashboard page.
export const totalOlts = 0;
export const totalOnus = 0;
export const totalCustomers = 0;
export const activeOnus = 0;
export const offlineOnus = 0;
