import Link from "next/link";
import { SessionExpiredError } from "@/api/axios/with-session-refresh";
import { changeAccountStatus, type BankAccount } from "@/api/services/account.service";
import { useAccountUpdate } from "@/hooks/account/useAccountUpdate";
import Button from "../common-components/Button";

export default function AccountStatusAction({ account }: { account: BankAccount }) {
  const { mutate, isPending, isSuccess, error } = useAccountUpdate(account.id, changeAccountStatus);
  const isBlocked = account.status === "blocked";

  if (error instanceof SessionExpiredError) {
    return (
      <p role="alert">
        Your session has expired. <Link href="/login" className="underline">Sign in again</Link>
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <Button variant="outline" disabled={isPending} onClick={() => mutate(isBlocked ? "active" : "blocked")}>
        {isPending ? "Updating status…" : isBlocked ? "Reactivate account" : "Block account"}
      </Button>
      {error && <p role="alert" className="text-sm text-red-700">Couldn’t update your account status. {error.message}</p>}
      {isSuccess && (
        <p role="status" className="text-sm text-slate-600">
          {isBlocked ? "Account blocked." : "Account reactivated."}
        </p>
      )}
    </div>
  );
}
