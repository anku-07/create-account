import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { SessionExpiredError } from "@/api/axios/with-session-refresh";
import type { BankAccount } from "@/api/services/account.service";
import { submitTransfer, TransferRejectedError, type TransferPayload } from "@/api/services/transfer.service";
import { useAccountQueryKey } from "@/hooks/account/useAccount";
import { useAccountTransaction } from "@/hooks/account/useAccountTransaction";
import { useBeneficiaries } from "@/hooks/transactions/useBeneficiaries";
import { transactionHistoryKey } from "@/hooks/transactions/useTransactionHistory";
import { formatRupees } from "@/utils/formatRupees";
import { parseRupeesToPaise } from "@/utils/parseRupees";
import Button from "../common-components/Button";
import CommonInput from "../common-components/CommonInput";
import BeneficiaryManager, { describeBeneficiary } from "./BeneficiaryManager";
import TransferReceipt from "./TransferReceipt";

interface ReviewedTransfer {
  payload: TransferPayload;
  recipient: string;
}

interface ConfirmedTransfer extends ReviewedTransfer {
  key: string;
}

const emptyFields = { beneficiaryId: "", amount: "", note: "" };

function readPendingTransfer(storageKey: string, accountId: string): ConfirmedTransfer | null {
  try {
    const stored = window.sessionStorage.getItem(storageKey);
    if (!stored) return null;
    const transfer: ConfirmedTransfer = JSON.parse(stored);
    return transfer?.payload?.sourceId === accountId && typeof transfer.key === "string"
      ? transfer
      : null;
  } catch {
    return null;
  }
}

export default function TransferForm({ account }: { account: BankAccount }) {
  const accountKey = useAccountQueryKey();
  const beneficiaries = useBeneficiaries(accountKey[1]);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <TransferEditor account={account} accountKey={accountKey} beneficiaries={beneficiaries} />
      </div>
      <BeneficiaryManager beneficiaries={beneficiaries} />
    </div>
  );
}

function TransferEditor({ account, accountKey, beneficiaries }: {
  account: BankAccount;
  accountKey: ReturnType<typeof useAccountQueryKey>;
  beneficiaries: ReturnType<typeof useBeneficiaries>;
}) {
  const client = useQueryClient();
  const storageKey = `bankflow:pending-transfer:${account.id}`;
  const [fields, setFields] = useState(emptyFields);
  const [validation, setValidation] = useState("");
  const [review, setReview] = useState<ReviewedTransfer | null>(null);
  const [pending, setPending] = useState(() => readPendingTransfer(storageKey, account.id));
  const submitting = useRef(false);
  const transfer = useAccountTransaction(account.id, submitTransfer, () => null);
  const { list } = beneficiaries;
  const saved = list.data ?? [];
  const active = account.status === "active";
  const draft = pending ?? review;
  const rejected = transfer.error instanceof TransferRejectedError;

  function refreshTransactions() {
    void client.invalidateQueries({ queryKey: accountKey, exact: true });
    void client.invalidateQueries({ queryKey: transactionHistoryKey(accountKey[1]) });
  }

  function clearPending(intent: ConfirmedTransfer) {
    if (readPendingTransfer(storageKey, account.id)?.key === intent.key) {
      try {
        window.sessionStorage.removeItem(storageKey);
      } catch {
        // The current tab can still clear its in-memory intent.
      }
    }
    setPending(null);
    setReview(null);
  }

  function reviewTransfer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!active) return;
    transfer.reset();
    setValidation("");
    const beneficiary = saved.find((item) => item.id === fields.beneficiaryId);
    const amount = parseRupeesToPaise(fields.amount);
    const note = fields.note.trim();
    if (beneficiary?.recipient?.status !== "active") {
      setValidation("Choose an available beneficiary.");
    } else if (amount === null) {
      setValidation("Enter a positive amount with up to 2 decimal places.");
    } else if (note.length > 140) {
      setValidation("Use 140 characters or fewer for the note.");
    } else {
      setReview({
        payload: { sourceId: account.id, beneficiaryId: beneficiary.id, amount, ...(note && { note }) },
        recipient: describeBeneficiary(beneficiary),
      });
    }
  }

  async function confirmTransfer() {
    if (!draft || !active || submitting.current || !transfer.canSubmit()) return;
    if (!pending && !saved.some((item) => item.id === draft.payload.beneficiaryId && item.recipient?.status === "active")) return;
    const intent = pending ?? { ...draft, key: window.crypto.randomUUID() };
    submitting.current = true;
    setPending(intent);
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(intent));
    } catch {
      // The current screen still holds the same key and payload for retries.
    }

    try {
      await transfer.mutateAsync({ key: intent.key, payload: intent.payload });
      clearPending(intent);
      setFields(emptyFields);
      refreshTransactions();
    } catch (error) {
      if (error instanceof TransferRejectedError) {
        clearPending(intent);
        if (error.status === 403 || error.status === 404) {
          void list.refetch();
          void client.invalidateQueries({ queryKey: accountKey, exact: true });
        }
      } else if (!(error instanceof SessionExpiredError)) {
        refreshTransactions();
      }
    } finally {
      submitting.current = false;
    }
  }

  if (transfer.data) {
    return <TransferReceipt transfer={transfer.data.transfer} onDone={transfer.reset} />;
  }

  if (draft) {
    const recipientUnavailable = !pending && !saved.some(
      (item) => item.id === draft.payload.beneficiaryId && item.recipient?.status === "active",
    );
    const sessionExpired = transfer.error instanceof SessionExpiredError;
    const unconfirmed = pending && !transfer.isPending;
    return (
      <section aria-labelledby="transfer-confirmation-title" className="space-y-4">
        <h3 id="transfer-confirmation-title" className="text-lg font-semibold">
          {unconfirmed ? "Unconfirmed transfer" : "Confirm transfer"}
        </h3>
        <dl className="space-y-2 text-sm">
          <div><dt className="text-slate-600">From</dt><dd>Account ending in {account.accountNumber.slice(-4)}</dd></div>
          <div><dt className="text-slate-600">To</dt><dd className="break-words">{draft.recipient}</dd></div>
          <div><dt className="text-slate-600">Amount</dt><dd className="break-all font-semibold">{formatRupees(draft.payload.amount)}</dd></div>
          {draft.payload.note && <div><dt className="text-slate-600">Note</dt><dd className="break-words">{draft.payload.note}</dd></div>}
        </dl>
        {!active && <p role="alert" className="text-sm text-red-700">Reactivate your account to send money.</p>}
        {recipientUnavailable && <p role="alert" className="text-sm text-red-700">This beneficiary is unavailable. Choose another recipient.</p>}
        {sessionExpired ? (
          <p role="alert" className="text-sm">Your session has expired. <Link href="/login" className="underline">Sign in again</Link> to retry this transfer.</p>
        ) : unconfirmed && (
          <p role="alert" className="text-sm text-red-700">
            We couldn’t confirm this transfer. Retry the same request to check the outcome or{' '}
            <Link href="/dashboard/transactions" className="underline">view your transaction history</Link>.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button disabled={!active || recipientUnavailable || transfer.isUpdating || sessionExpired} onClick={() => void confirmTransfer()}>
            {transfer.isPending ? "Sending…" : unconfirmed ? "Retry transfer" : "Confirm and send"}
          </Button>
          {!pending && <Button variant="outline" onClick={() => setReview(null)}>Edit details</Button>}
        </div>
      </section>
    );
  }

  return (
    <form onSubmit={reviewTransfer} className="space-y-4">
      {!active && <p className="text-sm text-slate-600">Reactivate your account to send money.</p>}
      <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
        Recipient
        <select
          name="beneficiaryId"
          value={fields.beneficiaryId}
          disabled={!active || !list.data}
          required
          onChange={(event) => setFields({ ...fields, beneficiaryId: event.target.value })}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-blue-700 disabled:bg-slate-50"
        >
          <option value="">{list.isPending ? "Loading beneficiaries…" : "Choose a saved beneficiary"}</option>
          {saved.map((beneficiary) => (
            <option key={beneficiary.id} value={beneficiary.id} disabled={beneficiary.recipient?.status !== "active"}>
              {describeBeneficiary(beneficiary)}{beneficiary.recipient?.status === "blocked" ? " · Blocked" : ""}
            </option>
          ))}
        </select>
      </label>
      {list.data && !saved.some((item) => item.recipient?.status === "active") && (
        <a href="#beneficiaries-title" className="text-sm text-blue-700 underline">Add a beneficiary to send money</a>
      )}
      <CommonInput label="Transfer amount (₹)" name="transferAmount" inputMode="decimal" value={fields.amount}
        disabled={!active} onChange={(event) => setFields({ ...fields, amount: event.target.value })} required />
      <CommonInput label="Note (optional)" name="note" value={fields.note}
        helperText="The note appears on both receipts."
        disabled={!active} onChange={(event) => setFields({ ...fields, note: event.target.value })} />
      {validation && <p role="alert" className="text-sm text-red-700">{validation}</p>}
      {rejected && <p role="alert" className="text-sm text-red-700">{transfer.error?.message}</p>}
      <Button type="submit" disabled={!active || !saved.some((item) => item.recipient?.status === "active") || transfer.isUpdating}>
        Review transfer
      </Button>
    </form>
  );
}
