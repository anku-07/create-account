"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { SessionExpiredError } from "@/api/axios/with-session-refresh";
import { useCreateAccount } from "@/hooks/account/useCreateAccount";
import Button from "../common-components/Button";
import AccountContent from "./AccountContent";

export default function OpenAccount() {
  const router = useRouter();
  const { mutate, isPending, error } = useCreateAccount();

  function openAccount() {
    mutate(undefined, { onSuccess: () => router.replace("/dashboard/accounts") });
  }

  return (
    <section className="max-w-md space-y-4 rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="text-xl font-semibold">Open a bank account</h2>
      <AccountContent empty={
        <OpenAccountForm error={error} isPending={isPending} onOpen={openAccount} />
      }>
        {() => (
          <div className="space-y-2">
            <p>You already have a bank account.</p>
            <Link href="/dashboard/accounts" className="text-sm font-medium text-blue-700 underline">
              View account details
            </Link>
          </div>
        )}
      </AccountContent>
    </section>
  );
}

function OpenAccountForm({
  error,
  isPending,
  onOpen,
}: {
  error: Error | null;
  isPending: boolean;
  onOpen: () => void;
}) {
  if (error instanceof SessionExpiredError) {
    return (
      <p role="alert">
        Your session has expired. <Link href="/login" className="underline">Sign in again</Link>
      </p>
    );
  }

  return (
    <>
      <p>Open a bank account to get your account number and UPI ID.</p>
      {error && <p role="alert" className="text-sm text-red-700">{error.message}</p>}
      <Button disabled={isPending} onClick={onOpen}>
        {isPending ? "Opening account…" : "Open account"}
      </Button>
    </>
  );
}
