import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { SessionExpiredError } from "@/api/axios/with-session-refresh";
import { BeneficiaryLookupLimitError, type Beneficiary } from "@/api/services/beneficiary.service";
import type { useBeneficiaries } from "@/hooks/transactions/useBeneficiaries";
import Button from "../common-components/Button";
import CommonInput from "../common-components/CommonInput";

export function describeBeneficiary(beneficiary: Beneficiary) {
  const { nickname, recipient } = beneficiary;
  const account = recipient ? `Account ending in ${recipient.accountLast4}` : "Recipient unavailable";
  return [nickname, recipient?.maskedName, account].filter(Boolean).join(" · ");
}

export default function BeneficiaryManager({ beneficiaries }: { beneficiaries: ReturnType<typeof useBeneficiaries> }) {
  const { list, add, remove } = beneficiaries;
  const [validation, setValidation] = useState<{ accountNumber?: string; nickname?: string }>({});
  const [retryAt, setRetryAt] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const sessionExpired = [list.error, add.error, remove.error].some((error) => error instanceof SessionExpiredError);

  useEffect(() => {
    if (!retryAt) return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) setRetryAt(0);
    }, 250);
    return () => window.clearInterval(timer);
  }, [retryAt]);

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (add.isPending || secondsLeft > 0 || sessionExpired) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const accountNumber = String(fields.get("accountNumber") ?? "").trim();
    const nickname = String(fields.get("nickname") ?? "").trim();
    const errors = {
      accountNumber: /^\d{12}$/.test(accountNumber) ? undefined : "Enter a 12-digit account number.",
      nickname: nickname.length <= 60 ? undefined : "Use 60 characters or fewer.",
    };
    setValidation(errors);
    add.reset();
    if (errors.accountNumber || errors.nickname) return;

    add.mutate({ accountNumber, ...(nickname && { nickname }) }, {
      onSuccess: () => form.reset(),
      onError: (error) => {
        if (error instanceof BeneficiaryLookupLimitError && error.retryAfterSeconds !== null) {
          setRetryAt(Date.now() + error.retryAfterSeconds * 1000);
          setSecondsLeft(error.retryAfterSeconds);
        }
      },
    });
  }

  return (
    <section aria-labelledby="beneficiaries-title" className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <h3 id="beneficiaries-title" className="font-semibold">Saved beneficiaries</h3>
      {sessionExpired ? (
        <p role="alert" className="text-sm">Your session has expired. <Link href="/login" className="underline">Sign in again</Link></p>
      ) : (
        <>
          <form onSubmit={handleAdd} className="space-y-3">
            <CommonInput label="Account number" name="accountNumber" inputMode="numeric" autoComplete="off"
              disabled={add.isPending} error={validation.accountNumber} required />
            <CommonInput label="Nickname (optional)" name="nickname" autoComplete="off"
              disabled={add.isPending} error={validation.nickname} />
            {secondsLeft > 0 ? (
              <p className="text-sm text-red-700">Too many account lookups. Try again in {secondsLeft}s.</p>
            ) : add.error && <p role="alert" className="text-sm text-red-700">{add.error.message}</p>}
            {add.isSuccess && <p role="status" className="text-sm text-emerald-700">Beneficiary added.</p>}
            <Button variant="outline" type="submit" disabled={add.isPending || secondsLeft > 0}>
              {add.isPending ? "Adding…" : "Add beneficiary"}
            </Button>
          </form>
          {list.isPending && <p role="status" className="text-sm text-slate-600">Loading beneficiaries…</p>}
          {list.error && (
            <div className="space-y-2">
              <p role="alert" className="text-sm text-red-700">Couldn’t load beneficiaries. {list.error.message}</p>
              <Button variant="outline" size="sm" disabled={list.isFetching} onClick={() => void list.refetch()}>Retry</Button>
            </div>
          )}
          {remove.error && <p role="alert" className="text-sm text-red-700">Couldn’t remove the beneficiary. {remove.error.message}</p>}
          {remove.isSuccess && <p role="status" className="text-sm text-emerald-700">Beneficiary removed.</p>}
          {list.data && (list.data.length === 0 ? (
            <p className="text-sm text-slate-600">You have no saved beneficiaries.</p>
          ) : (
            <ul className="divide-y divide-slate-200 border-t border-slate-200">
              {list.data.map((beneficiary) => (
                <li key={beneficiary.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="break-words font-medium">{describeBeneficiary(beneficiary)}</p>
                    {beneficiary.recipient?.status === "blocked" && <p className="text-slate-600">Blocked</p>}
                  </div>
                  <Button variant="outline" size="sm" disabled={remove.isPending}
                    aria-label={`Remove ${describeBeneficiary(beneficiary)}`} onClick={() => remove.mutate(beneficiary.id)}>
                    {remove.isPending && remove.variables === beneficiary.id ? "Removing…" : "Remove"}
                  </Button>
                </li>
              ))}
            </ul>
          ))}
        </>
      )}
    </section>
  );
}
