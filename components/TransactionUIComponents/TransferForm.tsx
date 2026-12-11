import Link from "next/link";
import { useState, type FormEvent } from "react";
import { SessionExpiredError } from "@/api/axios/with-session-refresh";
import type { BankAccount } from "@/api/services/account.service";
import { transferMoney } from "@/api/services/transaction.service";
import { useAccountTransaction } from "@/hooks/account/useAccountTransaction";
import { parseRupeesToPaise } from "@/utils/parseRupees";
import Button from "../common-components/Button";
import CommonInput from "../common-components/CommonInput";
import TransferReceipt from "./TransferReceipt";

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

  if (isSuccess && data.outcome === "completed") {
    return <TransferReceipt transaction={data.transaction} recipientAccount={variables.toAccountNumber} onDone={reset} />;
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
          We couldn’t confirm the transfer. {data.account ? "Your balance was refreshed. " : "Your balance couldn’t be refreshed. "}
          <Link href="/dashboard/transactions" className="underline">Check your transaction history</Link> before sending again.
        </p>
      )}
      <Button type="submit" className="w-full sm:w-auto" disabled={isBlocked || isUpdating}>
        {isPending ? "Sending…" : "Send money"}
      </Button>
    </form>
  );
}
