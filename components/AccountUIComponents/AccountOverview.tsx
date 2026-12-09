"use client";

import Link from "next/link";
import { formatRupees } from "@/utils/formatRupees";
import AccountContent from "./AccountContent";
import AccountQr from "./AccountQr";
import AccountStatusAction from "./AccountStatusAction";
import RefreshBalance from "./RefreshBalance";

export default function AccountOverview() {
  return (
    <div className="max-w-5xl space-y-5">
      <h2 className="text-2xl font-semibold tracking-tight">Accounts</h2>
      <AccountContent empty={
        <div className="max-w-md space-y-3 rounded-xl border border-slate-200 bg-white p-6">
          <p>You haven’t opened a bank account yet.</p>
          <Link href="/dashboard/create-account" className="text-sm font-medium text-blue-700 underline">
            Create Account
          </Link>
        </div>
      }>
        {(account) => (
          <div key={account.id} className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
              <h3 className="font-semibold">Your bank account</h3>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-3 text-sm">
                <dt>Account number</dt><dd>{account.accountNumber}</dd>
                <dt>UPI ID</dt><dd className="break-all">{account.upiId}</dd>
                <dt>Balance</dt><dd className="font-semibold tabular-nums">{formatRupees(account.balance)}</dd>
                <dt>Status</dt><dd className="capitalize">{account.status}</dd>
              </dl>
              <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-4">
                <RefreshBalance accountId={account.id} />
                <AccountStatusAction account={account} />
              </div>
            </div>
            <AccountQr account={account} />
          </div>
        )}
      </AccountContent>
    </div>
  );
}
