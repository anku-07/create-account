import Link from "next/link";
import { useState, type FormEvent } from "react";
import { SessionExpiredError } from "@/api/axios/with-session-refresh";
import type { BankAccount } from "@/api/services/account.service";
import { depositMoney } from "@/api/services/transaction.service";
import { useAccountTransaction } from "@/hooks/account/useAccountTransaction";
import { formatRupees } from "@/utils/formatRupees";
import { parseRupeesToPaise } from "@/utils/parseRupees";
import Button from "../common-components/Button";
import CommonInput from "../common-components/CommonInput";

export default function DepositForm({ account }: { account: BankAccount }) {
  const [amount, setAmount] = useState("");
  const [amountError, setAmountError] = useState("");
  const { mutate, isPending, isSuccess, isUpdating, canSubmit, data, error, reset } =
    useAccountTransaction(account.id, depositMoney);
  const isBlocked = account.status === "blocked";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBlocked || !canSubmit()) return;

    const paise = parseRupeesToPaise(amount);
    if (paise === null) {
      reset();
      setAmountError(`Enter an amount from ₹0.01 to ${formatRupees(Number.MAX_SAFE_INTEGER)} with up to 2 decimal places.`);
      return;
    }

    setAmountError("");
    mutate(paise, {
      onSuccess: (result) => {
        if (result.outcome === "completed") setAmount("");
      },
    });
  }

  return (
    <>
      {error instanceof SessionExpiredError ? (
        <p role="alert">
          Your session has expired. <Link href="/login" className="underline">Sign in again</Link>
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {isBlocked && <p className="text-sm text-slate-600">Reactivate your account to make a deposit.</p>}
          <CommonInput
            label="Deposit amount (₹)"
            name="depositAmount"
            inputMode="decimal"
            value={amount}
            error={amountError}
            disabled={isBlocked || isPending}
            onChange={(event) => {
              setAmount(event.target.value);
              setAmountError("");
              if (isSuccess) reset();
            }}
          />
          {error && <p role="alert" className="text-sm text-red-700">{error.message}</p>}
          {isSuccess && data.outcome === "completed" && (
            <p role="status" className="break-words text-sm text-slate-600">
              Deposited {formatRupees(data.transaction.amount)}. Reference {data.transaction.id}.
            </p>
          )}
          {isSuccess && data.outcome === "unconfirmed" && (
            <p role="alert" className="text-sm text-red-700">
              We couldn’t confirm the deposit. {data.account ? "Your balance was refreshed. " : "Your balance couldn’t be refreshed. "}
              <Link href="/dashboard/transactions" className="underline">Check your transaction history</Link> before depositing again.
            </p>
          )}
          <Button type="submit" className="w-full sm:w-auto" disabled={isBlocked || isUpdating}>
            {isPending ? "Depositing…" : "Deposit"}
          </Button>
        </form>
      )}
    </>
  );
}
