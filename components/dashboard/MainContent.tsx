"use client";

import { ReactNode } from "react";
import { useSidebar } from "./SidebarContext";

interface MainContentProps {
  children: ReactNode;
}

export default function MainContent({ children }: MainContentProps) {
  const { collapsed } = useSidebar();

  return (
    <main
      className={`
        flex-1 transition-all duration-300 ease-in-out
        ${collapsed ? "lg:ml-[72px]" : "lg:ml-64"}
      `}
    >
      <div className="p-6 lg:p-8 min-h-[calc(100vh-8rem)]">
        {children}
      </div>
    </main>
  );
}

