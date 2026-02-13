'use client';

import { TowerControl, Wifi, Users, WifiOff, Loader2 } from 'lucide-react';
import { StatCard } from '@/components/dashboard/stat-card';
import { MonitoringChart } from '@/components/dashboard/monitoring-chart';
import { ActivityLog } from '@/components/dashboard/activity-log';
import { useFirestore, useCollection, useMemoFirebase, type WithId, useUser } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Olt, Onu, Customer } from '@/lib/definitions';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
  const firestore = useFirestore();
  const { role, isRoleLoading } = useUser();

  const canViewAllStats = role === 'Admin' || role === 'Technician';

  const oltsQuery = useMemoFirebase(() => (firestore && canViewAllStats) ? collection(firestore, 'olts') : null, [firestore, canViewAllStats]);
  const onusQuery = useMemoFirebase(() => (firestore && canViewAllStats) ? collection(firestore, 'onus') : null, [firestore, canViewAllStats]);
  const customersQuery = useMemoFirebase(() => (firestore && canViewAllStats) ? collection(firestore, 'customers') : null, [firestore, canViewAllStats]);

  const { data: olts, isLoading: isLoadingOlts } = useCollection<Olt>(oltsQuery);
  const { data: onus, isLoading: isLoadingOnus } = useCollection<Onu>(onusQuery);
  const { data: customers, isLoading: isLoadingCustomers } = useCollection<Customer>(customersQuery);

  const totalOlts = olts?.length ?? 0;
  const totalOnus = onus?.length ?? 0;
  const totalCustomers = customers?.length ?? 0;
  const activeOnus = onus?.filter(o => o.status === 'Online').length ?? 0;
  const offlineOnus = (onus?.length ?? 0) - activeOnus;

  const isLoading = isRoleLoading || isLoadingOlts || isLoadingOnus || isLoadingCustomers;

  const StatDisplay = ({ value }: { value: string | number }) => (
    isLoading && canViewAllStats ? <Loader2 className="h-6 w-6 animate-spin" /> : <>{value}</>
  );

  return (
    <div className="flex flex-1 flex-col gap-4 md:gap-8">
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <StatCard title="Total OLTs" value={<StatDisplay value={totalOlts} />} icon={TowerControl} />
        <StatCard title="Total ONUs" value={<StatDisplay value={totalOnus} />} icon={Wifi} />
        <StatCard title="Total Customers" value={<StatDisplay value={totalCustomers} />} icon={Users} />
        <StatCard title="Active/Offline ONU" value={<StatDisplay value={`${activeOnus} / ${offlineOnus}`} />} icon={WifiOff} />
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
        <div className={cn("xl:col-span-2", !canViewAllStats && "xl:col-span-3")}>
          <MonitoringChart />
        </div>
        {canViewAllStats && (
          <div>
            <ActivityLog />
          </div>
        )}
      </div>
    </div>
  );
}
