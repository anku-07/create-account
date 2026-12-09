import Link from "next/link";
import { SessionExpiredError } from "@/api/axios/with-session-refresh";
import { useAccountUpdate } from "@/hooks/account/useAccountUpdate";
import { getAccountBalance } from "@/api/services/account.service";
import Button from "../common-components/Button";

export default function RefreshBalance({ accountId }: { accountId: string }) {
  const { mutate, isPending, isSuccess, error } = useAccountUpdate<void>(accountId, getAccountBalance);

  if (error instanceof SessionExpiredError) {
    return (
      <p role="alert">
        Your session has expired. <Link href="/login" className="underline">Sign in again</Link>
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <Button variant="outline" disabled={isPending} onClick={() => mutate()}>
        {isPending ? "Refreshing balance…" : "Refresh balance"}
      </Button>
      {error && <p role="alert" className="text-sm text-red-700">Couldn’t refresh your balance. {error.message}</p>}
      {isSuccess && <p role="status" className="text-sm text-slate-600">Balance refreshed.</p>}
    </div>
  );
}
