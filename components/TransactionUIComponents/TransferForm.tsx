import Link from "next/link";
import { useState, type FormEvent } from "react";
import { SessionExpiredError } from "@/api/axios/with-session-refresh";
import type { BankAccount } from "@/api/services/account.service";
import { transferMoney } from "@/api/services/transaction.service";
import { useAccountTransaction } from "@/hooks/account/useAccountTransaction";
import { formatRupees } from "@/utils/formatRupees";
import { parseRupeesToPaise } from "@/utils/parseRupees";
import Button from "../common-components/Button";
import CommonInput from "../common-components/CommonInput";

export default function TransferForm({ account }: { account: BankAccount }) {
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [recipientError, setRecipientError] = useState("");
  const [amountError, setAmountError] = useState("");
  const { mutate, isPending, isSuccess, isUpdating, canSubmit, data, error, variables, reset } =
    useAccountTransaction(account.id, transferMoney);
  const isBlocked = account.status === "blocked";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBlocked || !canSubmit()) return;

    const toAccountNumber = recipient.trim();
    const paise = parseRupeesToPaise(amount);
    let accountNumberError = "";
    if (!/^\d{12}$/.test(toAccountNumber)) {
      accountNumberError = "Enter the recipient’s 12-digit account number.";
    } else if (toAccountNumber === account.accountNumber) {
      accountNumberError = "Enter an account number different from your own.";
    }

    setRecipientError(accountNumberError);
    setAmountError(paise === null ? "Enter a valid positive amount with up to 2 decimal places." : "");
    if (accountNumberError || paise === null) {
      reset();
      return;
    }

    mutate({ toAccountNumber, amount: paise }, {
      onSuccess: (result) => {
        if (result.outcome !== "completed") return;
        setRecipient("");
        setAmount("");
      },
    });
  }

  if (error instanceof SessionExpiredError) {
    return (
      <p role="alert">
        Your session has expired. <Link href="/login" className="underline">Sign in again</Link>
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {isBlocked && <p className="text-sm text-slate-600">Reactivate your account to send money.</p>}
      <CommonInput
        label="Recipient account number"
        name="recipientAccount"
        inputMode="numeric"
        autoComplete="off"
        helperText="Enter the recipient’s 12-digit BankFlow account number."
        error={recipientError}
        disabled={isBlocked || isPending}
        value={recipient}
        onChange={(event) => {
          setRecipient(event.target.value);
          setRecipientError("");
          if (isSuccess) reset();
        }}
      />
      <CommonInput
        label="Transfer amount (₹)"
        name="transferAmount"
        inputMode="decimal"
        error={amountError}
        disabled={isBlocked || isPending}
        value={amount}
        onChange={(event) => {
          setAmount(event.target.value);
          setAmountError("");
          if (isSuccess) reset();
        }}
      />
      {error && <p role="alert" className="text-sm text-red-700">{error.message}</p>}
      {isSuccess && data.outcome === "unconfirmed" && (
        <p role="alert" className="text-sm text-red-700">
          We couldn’t confirm the transfer. {data.account
            ? "Your balance was refreshed. Review it before sending again."
            : "Your balance couldn’t be refreshed. Use Refresh balance before sending again."}
        </p>
      )}
      {isSuccess && data.outcome === "completed" && (
        <div role="status" className="space-y-1 text-sm text-slate-600">
          <p>Sent {formatRupees(variables.amount)} to account ending in {variables.toAccountNumber.slice(-4)}.</p>
          <p className="break-all">Transfer reference <span className="font-medium text-slate-900">{data.reference}</span></p>
        </div>
      )}
      <Button type="submit" className="w-full sm:w-auto" disabled={isBlocked || isUpdating}>
        {isPending ? "Sending…" : "Send money"}
      </Button>
    </form>
  );
}
