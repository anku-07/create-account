import { useMutation, useQueryClient, type NetworkMode } from "@tanstack/react-query";
import type { BankAccount } from "@/api/services/account.service";
import { useAccountQueryKey } from "./useAccount";

export const accountUpdateKey = (accountId: string) => ["account-update", accountId] as const;

export function useAccountUpdate<T>(
  accountId: string,
  request: (variables: T) => Promise<Partial<BankAccount>>,
) {
  return useAccountMutation(accountId, request, (account) => account);
}

export function useAccountMutation<T, TResult>(
  accountId: string,
  request: (variables: T) => Promise<TResult>,
  selectUpdate: (result: TResult) => Partial<BankAccount> | null,
  networkMode?: NetworkMode,
) {
  const queryClient = useQueryClient();
  const queryKey = useAccountQueryKey();

  return useMutation({
    mutationFn: request,
    mutationKey: accountUpdateKey(accountId),
    scope: { id: `account:${accountId}` },
    networkMode,
    retry: false,
    onMutate: () => ({ queryKey, accountId }),
    onSuccess: async (result, _variables, target) => {
      const update = selectUpdate(result);
      if (!target || !update) return;

      const filter = { queryKey: target.queryKey, exact: true };
      await queryClient.cancelQueries(filter);
      queryClient.setQueriesData<BankAccount | null>(filter, (account) =>
        account?.id === target.accountId ? { ...account, ...update } : account,
      );
    },
  });
}
