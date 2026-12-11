import { useIsMutating, useQueryClient } from "@tanstack/react-query";
import type { BankAccount } from "@/api/services/account.service";
import { accountUpdateKey, useAccountMutation } from "./useAccountUpdate";

export function useAccountTransaction<T, TResult extends { account: Partial<BankAccount> | null }>(
  accountId: string,
  request: (variables: T) => Promise<TResult>,
  selectUpdate: (result: TResult) => Partial<BankAccount> | null = (result) => result.account,
) {
  const queryClient = useQueryClient();
  const filter = { mutationKey: accountUpdateKey(accountId), exact: true };
  const isUpdating = useIsMutating(filter) > 0;
  const mutation = useAccountMutation(accountId, request, selectUpdate, "always");

  return {
    ...mutation,
    isUpdating,
    canSubmit: () => queryClient.isMutating(filter) === 0,
  };
}
