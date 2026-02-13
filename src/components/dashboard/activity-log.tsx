'use client';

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
import { Badge } from '@/components/ui/badge';
import { useFirestore, useCollection, useMemoFirebase, type WithId } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import type { ActivityLog as ActivityLogType } from '@/lib/definitions';
import { formatDistanceToNow } from 'date-fns';
import { Loader2 } from 'lucide-react';


export function ActivityLog() {
  const firestore = useFirestore();

  const logsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    // Query the last 10 logs, ordered by timestamp
    return query(collection(firestore, 'activityLogs'), orderBy('timestamp', 'desc'), limit(10));
  }, [firestore]);

  const { data: logs, isLoading } = useCollection<ActivityLogType>(logsQuery);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>The latest activities in the system.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
           <div className="flex justify-center items-center p-10">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
           </div>
        ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Action</TableHead>
              <TableHead>Target</TableHead>
              <TableHead className="text-right">Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs && logs.length > 0 ? logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>
                  <Badge variant="outline">{log.action}</Badge>
                </TableCell>
                <TableCell>
                  <div className="font-medium">{log.entityType}</div>
                  <div className="text-xs text-muted-foreground truncate" title={log.entityId}>
                    {log.details || log.entityId}
                  </div>
                </TableCell>
                <TableCell className="text-right text-xs text-muted-foreground">
                    {log.timestamp ? formatDistanceToNow(log.timestamp.toDate(), { addSuffix: true }) : 'N/A'}
                </TableCell>
              </TableRow>
            )) : (
                <TableRow>
                    <TableCell colSpan={3} className="text-center h-24">No recent activity found.</TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
        )}
      </CardContent>
    </Card>
  );
}
