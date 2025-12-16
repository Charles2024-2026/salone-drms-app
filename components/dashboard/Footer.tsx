"use client";

import { useSidebar } from "./SidebarContext";

export default function Footer() {
  const { collapsed } = useSidebar();

  return (
    <footer
      className={`
        bg-slate-900 text-white flex-shrink-0
        transition-all duration-300 ease-in-out
        ${collapsed ? "lg:ml-[72px]" : "lg:ml-64"}
      `}
    >
      <div className="px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between text-xs">
        <span className="text-slate-400">© {new Date().getFullYear()} Salone DRMS</span>
        <div className="flex items-center gap-4">
          <span className="text-slate-500 hidden sm:inline">Emergency:</span>
          <span className="font-mono font-bold text-amber-500">117</span>
        </div>
      </div>
    </footer>
  );
}

