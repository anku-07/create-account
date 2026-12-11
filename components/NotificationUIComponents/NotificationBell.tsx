import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { SessionExpiredError } from "@/api/axios/with-session-refresh";
import type { TransactionNotification } from "@/api/services/notification.service";
import { useAccount, useAccountQueryKey } from "@/hooks/account/useAccount";
import { useNotifications } from "@/hooks/notifications/useNotifications";
import { useNotificationStream } from "@/hooks/notifications/useNotificationStream";
import Button from "../common-components/Button";
import BellIcon from "../ui/BellIcon";
import NotificationList from "./NotificationList";

export default function NotificationBell() {
  const [, userKey] = useAccountQueryKey();
  const account = useAccount();
  const accountId = account.data?.id;
  useNotificationStream(userKey, accountId);

  return <NotificationPanel key={JSON.stringify([userKey, accountId])} userKey={userKey} accountId={accountId} accountLoading={account.isPending} accountError={account.error} retryAccount={() => account.refetch()} />;
}

function NotificationPanel({ userKey, accountId, accountLoading, accountError, retryAccount }: {
  userKey?: string;
  accountId?: string;
  accountLoading: boolean;
  accountError: Error | null;
  retryAccount: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const { list, markRead } = useNotifications(userKey, accountId);
  const items = list.data ?? [];
  const unread = items.filter((item) => item.readAt === null).length;
  const sessionExpired = [accountError, list.error, markRead.error].some((error) => error instanceof SessionExpiredError);

  useEffect(() => {
    if (!isOpen) return;
    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setIsOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (root.current?.contains(document.activeElement)) trigger.current?.focus();
      setIsOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  function openItem(item: TransactionNotification) {
    if (openId === item.id) {
      setOpenId(null);
      return;
    }
    setOpenId(item.id);
    if (!item.readAt && (!markRead.isPending || markRead.variables !== item.id)) markRead.mutate(item.id);
  }

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
        className="relative rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-700"
      >
        <BellIcon />
        {unread > 0 && (
          <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 min-w-4 rounded-full bg-blue-700 px-1 text-center text-[10px] font-semibold leading-4 text-white ring-2 ring-white">
            {unread}
          </span>
        )}
      </button>
      <section id={panelId} hidden={!isOpen} aria-label="Transaction notifications" className="absolute right-0 z-40 mt-2 w-[min(22rem,calc(100vw-5rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
        <h2 className="border-b border-slate-100 px-4 py-3 text-sm font-semibold">Notifications</h2>
        {sessionExpired ? (
          <p role="alert" className="p-4 text-sm">
            Your session has expired. <Link href="/login" className="underline">Sign in again</Link>
          </p>
        ) : (
          <>
            {(accountLoading || (accountId && list.isPending)) && <p role="status" className="p-4 text-sm text-slate-600">Loading notifications…</p>}
            {(list.error || (!accountId && accountError)) && (
              <div className="space-y-2 p-4">
                <p role="alert" className="text-sm">Couldn’t load notifications.</p>
                <Button variant="outline" size="sm" disabled={list.isFetching} onClick={accountId ? () => list.refetch() : retryAccount}>Retry</Button>
              </div>
            )}
            {markRead.error && (
              <div className="space-y-2 px-4 py-3">
                <p role="alert" className="text-sm">Couldn’t mark the notification as read. {markRead.error.message}</p>
                {markRead.variables && <Button variant="outline" size="sm" onClick={() => markRead.mutate(markRead.variables)}>Retry marking as read</Button>}
              </div>
            )}
            {(!accountLoading && !accountError && !accountId) || list.data ? (
              <div className="max-h-[min(28rem,65dvh)] overflow-y-auto">
                <NotificationList items={items} openId={openId} onOpen={openItem} />
              </div>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}
