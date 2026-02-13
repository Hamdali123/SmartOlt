'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Wifi,
  TowerControl,
  DollarSign,
  BrainCircuit,
  Settings,
  Package as PackageIcon,
} from 'lucide-react';

import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/icons';
import { useUser } from '@/firebase';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['Admin', 'Technician', 'Customer'] },
  { href: '/dashboard/olt', icon: TowerControl, label: 'OLT Management', roles: ['Admin', 'Technician'] },
  { href: '/dashboard/onu', icon: Wifi, label: 'ONU Management', roles: ['Admin', 'Technician'] },
  { href: '/dashboard/customers', icon: Users, label: 'Customers', roles: ['Admin', 'Technician'] },
  { href: '/dashboard/packages', icon: PackageIcon, label: 'Packages', roles: ['Admin'] },
  { href: '/dashboard/billing', icon: DollarSign, label: 'Billing', roles: ['Admin', 'Customer'] },
  { href: '/dashboard/monitoring', icon: BrainCircuit, label: 'Predictive Monitoring', roles: ['Admin', 'Technician'] },
  { href: '/dashboard/settings', icon: Settings, label: 'Settings', roles: ['Admin', 'Technician', 'Customer'] },
];

export function SidebarNav() {
  const pathname = usePathname();
  const { role, isRoleLoading } = useUser();

  if (isRoleLoading) {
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
       </Sidebar>
    )
  }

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
        {navItems.map((item) => {
          const isAllowed = role && item.roles.includes(role);

          const buttonElement = (
            <SidebarMenuButton
              isActive={isAllowed && pathname.startsWith(item.href) && (item.href === '/dashboard' ? pathname === item.href : true)}
              tooltip={!isAllowed ? `${item.label} (Admin/Tech only)` : item.label}
              disabled={!isAllowed}
            >
              <item.icon className="size-5 shrink-0" />
              <span>{item.label}</span>
            </SidebarMenuButton>
          );
          
          return (
            <SidebarMenuItem key={item.href}>
              {isAllowed ? (
                <Link href={item.href} legacyBehavior passHref>
                  {buttonElement}
                </Link>
              ) : (
                // When not allowed, don't wrap with Link to prevent navigation.
                // The disabled button will not be clickable and tooltip will explain why.
                buttonElement
              )}
            </SidebarMenuItem>
          )
        })}
      </SidebarMenu>
    </Sidebar>
  );
}
