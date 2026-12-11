import { queryOptions } from "@tanstack/react-query";
import { getNotifications, type TransactionNotification } from "@/api/services/notification.service";

export function mergeNotifications(current: TransactionNotification[], incoming: TransactionNotification[]) {
  const byId = new Map(current.map((item) => [item.id, item]));
  for (const item of incoming) {
    byId.set(item.id, { ...item, readAt: byId.get(item.id)?.readAt ?? item.readAt });
  }
  return [...byId.values()]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id))
    .slice(0, 50);
}

export function notificationQuery(userKey?: string, accountId?: string) {
  const queryKey = ["notifications", userKey, accountId] as const;
  return queryOptions({
    queryKey,
    enabled: Boolean(userKey && accountId),
    retry: false,
    queryFn: async ({ signal, client }) => {
      const previous = new Set(client.getQueryData<TransactionNotification[]>(queryKey)?.map((item) => item.id));
      const items = await getNotifications(signal);
      const current = client.getQueryData<TransactionNotification[]>(queryKey) ?? [];
      const byId = new Map(current.map((item) => [item.id, item]));
      // Keep live arrivals during this request and preserve any read acknowledged while it was in flight.
      const live = current.filter((item) => !previous.has(item.id));
      return mergeNotifications(live, items.map((item) => ({
        ...item,
        readAt: byId.get(item.id)?.readAt ?? item.readAt,
      })));
    },
  });
}
