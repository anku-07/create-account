import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { markNotificationRead, type TransactionNotification } from "@/api/services/notification.service";
import { mergeNotifications, notificationQuery } from "./notificationCache";

export function useNotifications(userKey?: string, accountId?: string) {
  const queryClient = useQueryClient();
  const options = notificationQuery(userKey, accountId);
  const list = useQuery(options);
  const markRead = useMutation({
    mutationFn: markNotificationRead,
    retry: false,
    onMutate: () => options.queryKey,
    onSuccess: (item, _id, key) => {
      if (!key) return;
      queryClient.setQueriesData<TransactionNotification[]>({ queryKey: key, exact: true }, (current) =>
        current?.some((notification) => notification.id === item.id)
          ? mergeNotifications(current, [item])
          : current,
      );
    },
  });

  return { list, markRead };
}
