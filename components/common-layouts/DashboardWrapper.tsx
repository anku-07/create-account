"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import DashboardSidebar from "./DashboardSidebar";
import DashboardHeader from "./DashboardHeader";
import ProtectedRoute from "./ProtectedRoute";

interface IDashboardWrapperProps {
  children: React.ReactNode;
}

const DashboardWrapper = ({ children }: IDashboardWrapperProps) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    main.current?.scrollTo(0, 0);
  }, [pathname]);

  return (
    <ProtectedRoute>
      <div className="flex h-dvh overflow-hidden bg-slate-50 text-slate-900">
        <DashboardSidebar
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <DashboardHeader onMenuClick={() => setMobileOpen(true)} />
          <main ref={main} className="dashboardBody min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="">{children}</div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default DashboardWrapper;
