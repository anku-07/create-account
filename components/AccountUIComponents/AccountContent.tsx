import type { ReactNode } from "react";
import Link from "next/link";
import { SessionExpiredError } from "@/api/axios/with-session-refresh";
import type { BankAccount } from "@/api/services/account.service";
import { useAccount } from "@/hooks/account/useAccount";
import Button from "../common-components/Button";

export default function AccountContent({
  empty,
  children,
}: {
  empty: ReactNode;
  children: (account: BankAccount) => ReactNode;
}) {
  const { data: account, error, isPending, isFetching, refetch } = useAccount();

  if (isPending) return <p role="status">Loading your bank account…</p>;

  if (error instanceof SessionExpiredError) {
    return (
      <p role="alert">
        Your session has expired. <Link href="/login" className="underline">Sign in again</Link>
      </p>
    );
  }

  return (
    <>
      {error && (
        <div className="space-y-2">
          <p role="alert">Couldn’t load your account. {error.message}</p>
          <Button variant="outline" disabled={isFetching} onClick={() => refetch()}>
            {isFetching ? "Retrying…" : "Retry"}
          </Button>
        </div>
      )}
      {account === null && !error && empty}
      {account && children(account)}
    </>
  );
}
