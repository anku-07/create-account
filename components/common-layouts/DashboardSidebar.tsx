"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React from "react";
import DashboardIcon from "../ui/DashboardIcon";
import AccountsIcon from "../ui/AccountsIcon";
import TransactionsIcon from "../ui/TransactionsIcon";
import TransfersIcon from "../ui/TransfersIcon";
import CloseIcon from "../ui/CloseIcon";
import LogoutIcon from "../ui/LogoutIcon";
import { useLogout } from "@/hooks/auth/useLogout";
import toast from "react-hot-toast";

interface DashboardSidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

const NAV_ITEMS = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: <DashboardIcon />,
  },
  {
    label: "Accounts",
    href: "/dashboard/accounts",
    icon: <AccountsIcon />,
  },
  {
    label: "Transactions",
    href: "/dashboard/transactions",
    icon: <TransactionsIcon />,
  },
  {
    label: "Deposit",
    href: "/dashboard/deposit",
    icon: <AccountsIcon />,
  },
  {
    label: "Transfers",
    href: "/dashboard/transfers",
    icon: <TransfersIcon />,
  },
];

const DashboardSidebar = ({
  mobileOpen = false,
  onClose,
}: DashboardSidebarProps) => {
  const router = useRouter();
  const pathname = usePathname();

  const { mutate } = useLogout();

  const handleLogout = () => {
    mutate(undefined, {
      onSuccess: () => {
        toast.success("Logout successful!");
        router.push("/login");
      },

      onError: (error) => {
        toast.error(error.message || "Logout failed!");
      },
    });
  };

  const sidebarContent = (
    <aside className="flex h-dvh w-[272px] flex-col justify-between border-r border-slate-200 bg-white p-5">
      <div>
        {/* Brand */}
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="flex items-center gap-3"
            onClick={onClose}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold tracking-wider text-white shadow-sm">
              CA
            </div>
            <div>
              <p className="text-base font-semibold tracking-tight text-slate-900">
                CA Bank
              </p>
              <p className="text-xs text-slate-500">Personal Banking</p>
            </div>
          </Link>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
            >
              <CloseIcon />
            </button>
          )}
        </div>

        {/* Navigation */}
        <div className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Menu
        </div>
        <nav aria-label="Dashboard" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href ||
              (item.href === "/dashboard/accounts" && pathname === "/dashboard/create-account");
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={onClose}
                className={[
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                ].join(" ")}
              >
                <span className={isActive ? "text-white" : "text-slate-400"}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom section */}
      <div className="space-y-4">
        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            256-bit Protected
          </div>
          <p className="mt-1 text-xs leading-relaxed text-emerald-700/90">
            Your session and transfers are encrypted end-to-end.
          </p>
        </div>

        <button
          onClick={handleLogout}
          type="button"
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
        >
          <LogoutIcon />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden shrink-0 lg:block">{sidebarContent}</div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-10">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};

export default DashboardSidebar;
