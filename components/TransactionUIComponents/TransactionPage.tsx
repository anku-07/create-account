"use client";

import Link from "next/link";
import { formatRupees } from "@/utils/formatRupees";
import AccountContent from "../AccountUIComponents/AccountContent";
import RefreshBalance from "../AccountUIComponents/RefreshBalance";
import DepositForm from "./DepositForm";
import TransferForm from "./TransferForm";

export default function TransactionPage({
  type,
}: {
  type: "deposit" | "transfer";
}) {
  const isDeposit = type === "deposit";

  return (
    <section
      className=" space-y-6"
      aria-labelledby="transaction-title"
    >
      <header className="space-y-2">
        <Link
          href="/dashboard"
          className="text-sm font-medium text-slate-600 hover:text-slate-900 hover:underline"
        >
          Back to overview
        </Link>
        <h2
          id="transaction-title"
          className="text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          {isDeposit ? "Deposit money" : "Transfer money"}
        </h2>
        <p className="text-sm text-slate-600">
          {isDeposit
            ? "Add simulated funds to your BankFlow account."
            : "Send funds to another BankFlow account."}
        </p>
      </header>
      <AccountContent
        empty={
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <p>
              Open a bank account to{" "}
              {isDeposit ? "make a deposit" : "send money"}.
            </p>
            <Link
              href="/dashboard/create-account"
              className="text-sm font-medium text-blue-700 underline"
            >
              Open an account
            </Link>
          </div>
        }
      >
        {(account) => (
          <div
            key={account.id}
            className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(14rem,0.65fr)]"
          >
            {isDeposit ? (
              <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <DepositForm account={account} />
              </div>
            ) : (
              <TransferForm account={account} />
            )}
            <aside className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
              <dl className="space-y-1">
                <dt className="text-sm text-slate-600">Available balance</dt>
                <dd className="break-words text-2xl font-semibold tracking-tight tabular-nums">
                  {formatRupees(account.balance)}
                </dd>
                <dt className="pt-2 text-sm text-slate-600">
                  {isDeposit ? "Deposit to" : "Transfer from"}
                </dt>
                <dd className="text-sm font-medium">
                  Account ending in {account.accountNumber.slice(-4)}
                </dd>
                {!isDeposit && (
                  <>
                    <dt className="pt-2 text-sm text-slate-600">Status</dt>
                    <dd className="text-sm font-medium capitalize">{account.status}</dd>
                  </>
                )}
              </dl>
              <RefreshBalance accountId={account.id} />
            </aside>
          </div>
        )}
      </AccountContent>
    </section>
  );
}
