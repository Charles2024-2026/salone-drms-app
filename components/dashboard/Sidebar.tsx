"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "./SidebarContext";
import {
  Menu,
  PanelLeftClose,
  Home,
  AlertTriangle,
  Wrench,
  Bell,
  BarChart3,
  Users,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface SidebarProps {
  nav: NavItem[];
  userRole?: string;
}

export default function Sidebar({ nav, userRole }: SidebarProps) {
  const pathname = usePathname();
  const { collapsed, toggle } = useSidebar();

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <aside
      className={`
        fixed left-0 top-16 bottom-0 z-40
        bg-slate-900 text-white
        transition-all duration-300 ease-in-out
        flex flex-col
        ${collapsed ? "w-[72px]" : "w-64"}
      `}
    >
      {/* Toggle Button at Top */}
      <div className={`p-3 border-b border-slate-700 ${collapsed ? "flex justify-center" : ""}`}>
        <button
          onClick={toggle}
          className={`
            flex items-center gap-3 px-3 py-2.5 rounded-lg w-full
            text-slate-300 hover:bg-slate-800 hover:text-white
            transition-colors
            ${collapsed ? "justify-center" : ""}
          `}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <Menu className="w-5 h-5" />
          ) : (
            <>
              <PanelLeftClose className="w-5 h-5" />
              <span className="text-sm font-medium">Collapse</span>
            </>
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <div className="space-y-1">
          {nav.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`
                  flex items-center gap-3 rounded-lg
                  transition-all duration-200
                  ${collapsed ? "px-3 py-3 justify-center" : "px-3 py-2.5"}
                  ${
                    active
                      ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }
                `}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!collapsed && (
                  <span className="text-sm font-medium truncate">{item.label}</span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom Section */}
      <div className="border-t border-slate-700 p-3">
        {!collapsed ? (
          <div className="text-xs text-slate-400 space-y-2">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>System Online</span>
            </div>
            <p className="text-slate-500 leading-relaxed">
              Role: <span className="text-slate-400">{userRole || "User"}</span>
            </p>
          </div>
        ) : (
          <div className="flex justify-center">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
        )}
      </div>
    </aside>
  );
}

// Export icon mapping for use in other components
export const navIcons = {
  home: Home,
  incidents: AlertTriangle,
  resources: Wrench,
  alerts: Bell,
  analytics: BarChart3,
  users: Users,
} as const;
