import { useQuery } from "@tanstack/react-query";
import {
  getTransactionHistory,
  type TransactionHistoryFilters,
} from "@/api/services/transaction.service";
import { useAccountQueryKey } from "@/hooks/account/useAccount";

export const transactionHistoryKey = (userKey?: string) => ["transaction-history", userKey] as const;

export function useTransactionHistory(filters: TransactionHistoryFilters, page: number) {
  const [, userKey] = useAccountQueryKey();

  return useQuery({
    queryKey: [...transactionHistoryKey(userKey), filters, page],
    queryFn: ({ signal }) => getTransactionHistory({ ...filters, page }, signal),
    enabled: Boolean(userKey),
    gcTime: 0,
    retry: false,
  });
}
