import type { ReactNode } from "react";
import DashboardWrapper from "@/components/common-layouts/DashboardWrapper";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardWrapper>{children}</DashboardWrapper>;
}
