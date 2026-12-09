import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { SessionExpiredError } from "@/api/axios/with-session-refresh";
import { generateAccountQr, type BankAccount } from "@/api/services/account.service";
import { useAccountUpdate } from "@/hooks/account/useAccountUpdate";
import Button from "../common-components/Button";
import CommonInput from "../common-components/CommonInput";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export default function AccountQr({ account }: { account: BankAccount }) {
  const [amount, setAmount] = useState("");
  const [amountError, setAmountError] = useState("");
  const { mutate, isPending, error, reset } = useAccountUpdate(account.id, generateAccountQr);
  const qrAmount = new URLSearchParams(account.upiUri.split("?")[1]).get("am");
  const sessionExpired = error instanceof SessionExpiredError;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending || sessionExpired) return;

    const value = amount.trim();
    if (value && (!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(value) ||
        !Number.isFinite(Number(value)) || Number(value) <= 0)) {
      setAmountError("Enter a positive amount with up to 2 decimal places.");
      return;
    }

    setAmountError("");
    mutate(value || undefined);
  }

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <h3 className="font-semibold">UPI payment QR</h3>
      <figure className="space-y-2">
        <Image src={account.qrCode} alt="UPI payment QR code" width={180} height={180} unoptimized />
        <figcaption className="text-sm text-slate-700" aria-live="polite">
          {qrAmount ? `Payment request for ${rupees.format(Number(qrAmount))}` : "Payer chooses the amount"}
        </figcaption>
      </figure>
      {sessionExpired ? (
        <p role="alert">
          Your session has expired. <Link href="/login" className="underline">Sign in again</Link>
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <CommonInput
            label="Amount (₹)"
            name="qrAmount"
            inputMode="decimal"
            helperText="Leave blank to let the payer choose the amount."
            error={amountError}
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value);
              setAmountError("");
              if (error) reset();
            }}
          />
          {error && <p role="alert" className="text-sm text-red-700">Couldn’t generate the QR code. {error.message}</p>}
          <Button type="submit" disabled={isPending}>
            {isPending ? "Generating QR…" : "Generate QR"}
          </Button>
        </form>
      )}
    </section>
  );
}
