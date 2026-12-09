"use client";

import Link from "next/link";
import { useState } from "react";
import { SessionExpiredError } from "@/api/axios/with-session-refresh";
import type { TransactionHistoryFilters } from "@/api/services/transaction.service";
import { useTransactionHistory } from "@/hooks/transactions/useTransactionHistory";
import Button from "../common-components/Button";
import HistoryFilters, { defaultHistoryFilters } from "./HistoryFilters";
import HistoryList from "./HistoryList";

export default function TransactionHistory() {
  const [filters, setFilters] = useState(defaultHistoryFilters);
  const [page, setPage] = useState(1);
  const { data, error, isPending, isFetching, refetch } = useTransactionHistory(
    filters,
    page,
  );
  const hasFilters = Boolean(
    filters.type || filters.startDate || filters.endDate,
  );

  function applyFilters(next: TransactionHistoryFilters) {
    setFilters(next);
    setPage(1);
  }

  return (
    <section
      aria-labelledby="history-title"
      className=" space-y-5"
    >
      <h2
        id="history-title"
        className="text-2xl font-semibold tracking-tight sm:text-3xl"
      >
        Transactions
      </h2>
      {error instanceof SessionExpiredError ? (
        <p role="alert">
          Your session has expired.{" "}
          <Link href="/login" className="underline">
            Sign in again
          </Link>
        </p>
      ) : data === null && !error ? (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-5">
          <p>Open a bank account to view transaction history.</p>
          <Link
            href="/dashboard/create-account"
            className="text-sm font-medium text-blue-700 underline"
          >
            Open an account
          </Link>
        </div>
      ) : (
        <>
          <HistoryFilters onApply={applyFilters} />
          {isPending && <p role="status">Loading transactions…</p>}
          {error && (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-5">
              <p role="alert">Couldn’t load transactions. {error.message}</p>
              <Button
                variant="outline"
                disabled={isFetching}
                onClick={() => refetch()}
              >
                Retry
              </Button>
            </div>
          )}
          {data && (
            <div
              className="rounded-xl border border-slate-200 bg-white"
              aria-busy={isFetching}
            >
              {data.transactions.length ? (
                <HistoryList entries={data.transactions} />
              ) : (
                <p role="status" className="p-5 text-sm text-slate-600">
                  {hasFilters
                    ? "No transactions match these filters."
                    : "You haven’t made any transactions yet."}
                </p>
              )}
              {(data.pagination.page > 1 || data.pagination.totalPages > 1) && (
                <nav
                  aria-label="Transaction pages"
                  className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 sm:px-5"
                >
                  <p className="text-sm text-slate-600">
                    Page {data.pagination.page} of {data.pagination.totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isFetching || data.pagination.page <= 1}
                      onClick={() => setPage(data.pagination.page - 1)}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={
                        isFetching ||
                        data.pagination.page >= data.pagination.totalPages
                      }
                      onClick={() => setPage(data.pagination.page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </nav>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
