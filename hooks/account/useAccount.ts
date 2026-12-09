import { useQuery } from "@tanstack/react-query";
import { getMyAccount, type BankAccount } from "@/api/services/account.service";
import { useProfile } from "@/hooks/auth/useProfile";

export function useAccountQueryKey() {
  const { data: profile } = useProfile();
  const userKey = profile?.user?.id ?? profile?.user?._id ?? profile?.user?.email;
  return ["account", userKey] as const;
}

export function useAccount() {
  const queryKey = useAccountQueryKey();
  return useQuery({
    queryKey,
    queryFn: async ({ signal, client }) => {
      const account = await getMyAccount(signal);
      const cachedAccount = client.getQueryData<BankAccount | null>(queryKey);
      if (account && cachedAccount?.id === account.id) {
        return { ...account, qrCode: cachedAccount.qrCode, upiUri: cachedAccount.upiUri };
      }
      return account;
    },
    enabled: Boolean(queryKey[1]),
    retry: false,
  });
}
