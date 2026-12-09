import { useIsMutating, useQueryClient } from "@tanstack/react-query";
import type { BankAccount } from "@/api/services/account.service";
import { accountUpdateKey, useAccountMutation } from "./useAccountUpdate";

export function useAccountTransaction<T, TResult extends { account: Partial<BankAccount> | null }>(
  accountId: string,
  request: (variables: T) => Promise<TResult>,
) {
  const queryClient = useQueryClient();
  const filter = { mutationKey: accountUpdateKey(accountId), exact: true };
  const isUpdating = useIsMutating(filter) > 0;
  const mutation = useAccountMutation(accountId, request, (result) => result.account, "always");

  return {
    ...mutation,
    isUpdating,
    canSubmit: () => queryClient.isMutating(filter) === 0,
  };
}
