'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { ChartTooltipContent, ChartContainer } from '@/components/ui/chart';
import { mockChartData } from '@/lib/placeholder-data';

const chartConfig = {
    download: {
      label: "Download",
      color: "hsl(var(--primary))",
    },
    upload: {
      label: "Upload",
      color: "hsl(var(--accent))",
    },
};

export function MonitoringChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Bandwidth Monitoring</CardTitle>
        <CardDescription>Real-time traffic for the last 7 days</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
            <BarChart data={mockChartData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <XAxis dataKey="date" tickLine={false} axisLine={false} stroke="#888888" fontSize={12} />
                <YAxis tickLine={false} axisLine={false} stroke="#888888" fontSize={12} tickFormatter={(value) => `${value / 1000}K`} />
                <Tooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                <Bar dataKey="download" fill="var(--color-download)" radius={4} />
                <Bar dataKey="upload" fill="var(--color-upload)" radius={4} />
            </BarChart>
            </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
