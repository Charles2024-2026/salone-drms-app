"use client";

import Link from "next/link";
import { canAccessAnalytics, canManageUsers, roleHomePath } from "@/lib/rbac";
import { SidebarProvider } from "./SidebarContext";
import Sidebar from "./Sidebar";
import MainContent from "./MainContent";
import Footer from "./Footer";
import MobileNav from "./MobileNav";
import UserDropdown from "./UserDropdown";
import NotificationBell from "./NotificationBell";
import {
  Home,
  AlertTriangle,
  Wrench,
  Bell,
  BarChart3,
  Users,
} from "lucide-react";

export default function DashboardShell(props: {
  user: { name?: string; email?: string; role?: string };
  children: React.ReactNode;
}) {
  const { user, children } = props;
  const home = roleHomePath(user.role);

  const nav = [
    { href: home, label: "Home", icon: Home },
    { href: `${home}/incidents`, label: "Incidents", icon: AlertTriangle },
    { href: `${home}/resources`, label: "Resources", icon: Wrench },
    { href: `${home}/alerts`, label: "Alerts", icon: Bell },
    { href: `/dashboard/notifications`, label: "Notifications", icon: Bell },
    ...(canAccessAnalytics(user.role) ? [{ href: `${home}/analytics`, label: "Analytics", icon: BarChart3 }] : []),
    ...(canManageUsers(user.role) ? [{ href: `${home}/users`, label: "Users", icon: Users }] : []),
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen bg-slate-100 flex flex-col">
        {/* Header */}
        <header className="bg-slate-900 text-white sticky top-0 z-50 h-16 flex-shrink-0">
          <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
            <Link href={home} className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold text-lg shadow-lg shadow-emerald-600/30">
                SL
              </div>
              <div className="hidden sm:block">
                <div className="font-semibold text-white">Salone DRMS</div>
                <div className="text-xs text-slate-400">Disaster Response Management</div>
              </div>
            </Link>

            <div className="flex items-center gap-3">
              {/* Notification bell */}
              <NotificationBell />

              {/* Quick Actions */}
              <div className="hidden md:flex items-center gap-2">
                <Link
                  href={`${home}/alerts/new`}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-900 transition-colors flex items-center gap-1.5"
                >
                  <Bell className="w-3.5 h-3.5" />
                  New Alert
                </Link>
              </div>

              {/* User Dropdown */}
              <UserDropdown user={{ name: user.name, email: user.email }} />
            </div>
          </div>
        </header>

        {/* Main Layout with Sidebar */}
        <div className="flex flex-1">
          {/* Sidebar - Hidden on mobile */}
          <div className="hidden lg:block">
            <Sidebar nav={nav} userRole={user.role} />
          </div>

          {/* Content Area */}
          <MainContent>{children}</MainContent>
        </div>

        {/* Footer */}
        <Footer />

        {/* Mobile Bottom Navigation */}
        <MobileNav nav={nav} />

        {/* Spacer for mobile bottom nav */}
        <div className="lg:hidden h-20" />
      </div>
    </SidebarProvider>
  );
}
