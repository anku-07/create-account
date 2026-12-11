import type { TransactionHistoryEntry } from "@/api/services/transaction.service";
import { formatRupees } from "@/utils/formatRupees";

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export default function HistoryList({ entries }: { entries: TransactionHistoryEntry[] }) {
  return (
    <ul aria-label="Transaction history" className="divide-y divide-slate-200">
      {entries.map((entry) => {
        const isCredit = entry.direction === "credit";
        const title = entry.type === "deposit" ? "Deposit" : isCredit ? "Incoming transfer" : "Outgoing transfer";
        const counterparty = isCredit ? entry.senderName : entry.receiverName;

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
          </li>
        );
      })}
    </ul>
  );
}
