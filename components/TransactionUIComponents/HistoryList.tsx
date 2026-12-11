import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SessionExpiredError } from "@/api/axios/with-session-refresh";
import type { TransactionHistoryEntry } from "@/api/services/transaction.service";
import { getTransferReceipt } from "@/api/services/transfer.service";
import { useAccountQueryKey } from "@/hooks/account/useAccount";
import { formatRupees } from "@/utils/formatRupees";
import Button from "../common-components/Button";
import TransferReceipt from "./TransferReceipt";

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export default function HistoryList({ entries }: { entries: TransactionHistoryEntry[] }) {
  const [openReceiptId, setOpenReceiptId] = useState<string | null>(null);

  return (
    <ul aria-label="Transaction history" className="divide-y divide-slate-200">
      {entries.map((entry) => {
        const isCredit = entry.direction === "credit";
        const title = entry.type === "deposit" ? "Deposit" : isCredit ? "Incoming transfer" : "Outgoing transfer";
        const counterparty = isCredit ? entry.senderName : entry.receiverName;
        const receiptOpen = openReceiptId === entry.id;

        return (
          <li key={entry.id} className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-x-3 gap-y-1 px-4 py-4 sm:px-5">
            <div className="min-w-0">
              <p className="font-medium">{title}</p>
              {entry.type === "transfer" && counterparty && (
                <p className="break-words text-sm text-slate-600">{isCredit ? "From" : "To"} {counterparty}</p>
              )}
            </div>
            <p className={`break-all text-right font-semibold tabular-nums ${isCredit ? "text-emerald-700" : "text-slate-900"}`}>
              {isCredit ? "+" : "−"}{formatRupees(entry.amount)}
            </p>
            <time dateTime={entry.createdAt} className="text-sm text-slate-600">
              {dateFormatter.format(new Date(entry.createdAt))} UTC
            </time>
            <p className="text-right text-sm text-slate-600">{isCredit ? "Credit" : "Debit"}</p>
            <p className="col-span-2 break-all text-xs text-slate-600">
              Reference {entry.id} <span aria-hidden="true">·</span> <span className="capitalize">{entry.status}</span>
            </p>
            {entry.type === "transfer" && (
              <div className="col-span-2 space-y-3 pt-1">
                <Button variant="outline" size="sm" aria-expanded={receiptOpen}
                  onClick={() => setOpenReceiptId(receiptOpen ? null : entry.id)}>
                  {receiptOpen ? "Hide receipt" : "View receipt"}
                </Button>
                {receiptOpen && <HistoryTransferReceipt id={entry.id} />}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function HistoryTransferReceipt({ id }: { id: string }) {
  const [, userKey] = useAccountQueryKey();
  const receipt = useQuery({
    queryKey: ["transfer-receipt", userKey, id],
    queryFn: ({ signal }) => getTransferReceipt(id, signal),
    enabled: Boolean(userKey),
    staleTime: Infinity,
    retry: false,
  });

  if (receipt.isPending) return <p role="status" className="text-sm">Loading receipt…</p>;
  if (receipt.error instanceof SessionExpiredError) {
    return <p role="alert" className="text-sm">Your session has expired. <Link href="/login" className="underline">Sign in again</Link></p>;
  }
  if (receipt.error) {
    return (
      <div className="space-y-2">
        <p role="alert" className="text-sm text-red-700">Couldn’t load the transfer receipt.</p>
        <Button variant="outline" size="sm" disabled={receipt.isFetching} onClick={() => void receipt.refetch()}>Retry</Button>
      </div>
    );
  }
  if (!receipt.data) return <p className="text-sm text-slate-600">A detailed receipt is unavailable for this transfer.</p>;

  return (
    <div className="rounded-lg border border-slate-200 p-4 sm:p-5">
      <TransferReceipt transfer={receipt.data} />
    </div>
  );
}
