import type { TransactionNotification } from "@/api/services/notification.service";
import { formatRupees } from "@/utils/formatRupees";

const notificationDate = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

interface NotificationListProps {
  items: TransactionNotification[];
  openId: string | null;
  onOpen: (notification: TransactionNotification) => void;
}

export default function NotificationList({ items, openId, onOpen }: NotificationListProps) {
  if (!items.length) return <p className="px-4 py-5 text-sm text-slate-600">No transaction notifications yet.</p>;

  return (
    <ul className="divide-y divide-slate-100">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const isDebit = item.direction === "debit";
        const counterparty = isDebit ? item.receiverName : item.senderName;
        return (
          <li key={item.id} className={item.readAt ? "" : "bg-blue-50/70"}>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`notification-${item.id}`}
              onClick={() => onOpen(item)}
              className="flex w-full gap-3 px-4 py-3 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-700 focus-visible:-outline-offset-2"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <p className={`break-words text-sm ${item.readAt ? "font-medium" : "font-semibold"}`}>
                  {!item.readAt && <span className="sr-only">Unread. </span>}
                  {item.title}
                </p>
                {counterparty && (
                  <p className="break-words text-xs text-slate-600">{isDebit ? "To" : "From"} {counterparty}</p>
                )}
              </div>
              <p className={`max-w-[55%] break-all text-right text-sm font-semibold tabular-nums ${isDebit ? "text-slate-900" : "text-emerald-700"}`}>
                {isDebit ? "−" : "+"}{formatRupees(item.amount)}
              </p>
            </button>
            <div id={`notification-${item.id}`} hidden={!isOpen} className="px-4 pb-3 text-xs text-slate-600">
              <time dateTime={item.createdAt}>{notificationDate.format(new Date(item.createdAt))} IST</time>
              <p className="mt-1 break-all">Reference {item.id}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
