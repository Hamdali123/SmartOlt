import { TowerControl, Wifi, Users, WifiOff } from 'lucide-react';
import { StatCard } from '@/components/dashboard/stat-card';
import { MonitoringChart } from '@/components/dashboard/monitoring-chart';
import { ActivityLog } from '@/components/dashboard/activity-log';
import {
  totalOlts,
  totalOnus,
  totalCustomers,
  activeOnus,
  offlineOnus,
} from '@/lib/placeholder-data';

export default function DashboardPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 md:gap-8">
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <StatCard title="Total OLTs" value={totalOlts} icon={TowerControl} />
        <StatCard title="Total ONUs" value={totalOnus} icon={Wifi} />
        <StatCard title="Total Customers" value={totalCustomers} icon={Users} />
        <StatCard title="Active/Offline ONU" value={`${activeOnus} / ${offlineOnus}`} icon={WifiOff} />
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <MonitoringChart />
        </div>
        <div>
          <ActivityLog />
        </div>
      </div>
    </div>
  );
}
