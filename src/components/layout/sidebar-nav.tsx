'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Wifi,
  TowerControl,
  Cable,
  DollarSign,
  BrainCircuit,
} from 'lucide-react';

import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/icons';
import { cn } from '@/lib/utils';


const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/olt', icon: TowerControl, label: 'OLT Management' },
  { href: '/onu', icon: Wifi, label: 'ONU Management' },
  { href: '/customers', icon: Users, label: 'Customers' },
  { href: '/billing', icon: DollarSign, label: 'Billing' },
  { href: '/monitoring', icon: BrainCircuit, label: 'Predictive Monitoring' },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader>
        <div
          data-sidebar="header-content"
          className="flex items-center gap-2 group-data-[collapsible=icon]:justify-center"
        >
          <Logo className="size-8 shrink-0" />
          <span className="text-lg font-headline font-semibold text-sidebar-foreground group-data-[collapsible=icon]:hidden">
            FiberLink
          </span>
        </div>
      </SidebarHeader>
      <SidebarMenu>
        {navItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <Link href={item.href} legacyBehavior passHref>
              <SidebarMenuButton
                isActive={pathname === item.href}
                tooltip={item.label}
              >
                <item.icon className="size-5 shrink-0" />
                <span>{item.label}</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </Sidebar>
  );
}
