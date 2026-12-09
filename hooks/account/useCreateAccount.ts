import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createAccount } from "@/api/services/account.service";
import { useAccountQueryKey } from "./useAccount";

export function useCreateAccount() {
  const queryClient = useQueryClient();
  const queryKey = useAccountQueryKey();

  return useMutation({
    mutationFn: createAccount,
    retry: false,
    onMutate: () => queryKey,
    onSuccess: async (account, _variables, originalKey) => {
      const filter = { queryKey: originalKey, exact: true };
      await queryClient.cancelQueries(filter);
      queryClient.setQueriesData(filter, account);
    },
  });
}
