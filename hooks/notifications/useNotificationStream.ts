import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { SessionExpiredError } from "@/api/axios/with-session-refresh";
import type { BankAccount } from "@/api/services/account.service";
import { openNotificationStream, type TransactionNotification } from "@/api/services/notification.service";
import { formatRupees } from "@/utils/formatRupees";
import { transactionHistoryKey } from "@/hooks/transactions/useTransactionHistory";
import { mergeNotifications, notificationQuery } from "./notificationCache";

export function useNotificationStream(userKey?: string, accountId?: string) {
  const client = useQueryClient();

  useEffect(() => {
    if (!userKey || !accountId || typeof EventSource === "undefined") return;

    const accountKey = ["account", userKey] as const;
    const options = notificationQuery(userKey, accountId);
    const seen = new Set<string>();
    let source: EventSource | undefined;
    let reconnectTimer: number | undefined;
    let closed = false;
    let delay = 1000;
    const isCurrent = () => !closed && client.getQueryData<BankAccount>(accountKey)?.id === accountId;
    function refreshTransactions() {
      void client.invalidateQueries({ queryKey: accountKey, exact: true });
      void client.invalidateQueries({ queryKey: transactionHistoryKey(userKey) });
    }

    async function reconcileAfterReady() {
      // A read already in flight may have started before the stream cursor was ready.
      if (client.isFetching({ queryKey: options.queryKey, exact: true })) {
        await client.fetchQuery(options).catch(() => undefined);
      }
      if (isCurrent()) await client.fetchQuery(options).catch(() => undefined);
    }

    async function reconnect() {
      if (!isCurrent()) return;
      try {
        // EventSource hides HTTP status. This request can refresh an expired session.
        await client.fetchQuery(options);
      } catch (error) {
        if (error instanceof SessionExpiredError) return;
      }
      if (isCurrent()) connect();
    }

    function connect() {
      const stream = openNotificationStream();
      source = stream;

      stream.addEventListener("ready", () => {
        if (!isCurrent() || source !== stream) return;
        delay = 1000;
        void reconcileAfterReady();
        refreshTransactions();
      });

      stream.addEventListener("notification", (event: MessageEvent<string>) => {
        if (!isCurrent() || source !== stream) return;
        let item: TransactionNotification;
        try {
          item = JSON.parse(event.data);
          if (!item || typeof item.id !== "string" || typeof item.createdAt !== "string" ||
              typeof item.title !== "string" || (item.direction !== "debit" && item.direction !== "credit") ||
              !Number.isSafeInteger(item.amount) || item.amount <= 0) return;
        } catch {
          return;
        }

        client.setQueryData<TransactionNotification[]>(options.queryKey, (current = []) =>
          mergeNotifications(current, [item]),
        );
        if (seen.has(item.id)) return;

        seen.add(item.id);
        const isDebit = item.direction === "debit";
        const counterparty = isDebit ? item.receiverName : item.senderName;
        const name = counterparty ? ` ${isDebit ? "to" : "from"} ${counterparty}` : "";
        const amount = `${isDebit ? "−" : "+"}${formatRupees(item.amount)}`;
        toast.success(`${item.title} · ${amount}${name}`);
        refreshTransactions();
      });

      stream.addEventListener("error", () => {
        if (!isCurrent() || source !== stream) return;
        stream.close();
        source = undefined;
        reconnectTimer = window.setTimeout(() => void reconnect(), delay);
        delay = Math.min(delay * 2, 30_000);
      });
    }

    connect();
    return () => {
      closed = true;
      if (reconnectTimer !== undefined) window.clearTimeout(reconnectTimer);
      source?.close();
    };
  }, [accountId, client, userKey]);
}
