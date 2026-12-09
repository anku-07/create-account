"use client";

import Link from "next/link";
import { formatRupees } from "@/utils/formatRupees";
import AccountContent from "../AccountUIComponents/AccountContent";

export default function DashboardUI() {
  return (
    <section className="max-w-2xl space-y-5" aria-labelledby="overview-heading">
      <h2 id="overview-heading" className="text-2xl font-semibold tracking-tight">Overview</h2>
      <AccountContent empty={
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
          <p>You haven’t opened a bank account yet.</p>
          <Link href="/dashboard/create-account" className="text-sm font-medium text-blue-700 underline">
            Create Account
          </Link>
        </div>
      }>
        {(account) => (
          <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <dl className="flex flex-wrap items-end gap-x-8 gap-y-4">
              <div className="min-w-0">
                <dt className="text-sm text-slate-600">Available balance</dt>
                <dd className="break-words text-3xl font-semibold tabular-nums">{formatRupees(account.balance)}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-600">Account status</dt>
                <dd className="font-medium capitalize">{account.status}</dd>
              </div>
            </dl>
            <Link href="/dashboard/accounts" className="text-sm font-medium text-blue-700 underline">
              View account details
            </Link>
          </div>
        )}
      </AccountContent>
    </section>
  );
}
