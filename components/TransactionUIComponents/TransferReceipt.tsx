import { useEffect, useRef, useState } from "react";
import { createReceiptImage } from "@/utils/createReceiptImage";
import { formatRupees } from "@/utils/formatRupees";
import Button from "../common-components/Button";

const receiptDate = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

interface TransferReceiptProps {
  transaction: { id: string; amount: number; createdAt: string; receiverName?: string | null };
  recipientAccount: string;
  onDone: () => void;
}

function downloadImage(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function TransferReceipt({ transaction, recipientAccount, onDone }: TransferReceiptProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [feedback, setFeedback] = useState("");
  const amount = formatRupees(transaction.amount);
  const maskedAccount = `Account ending in ${recipientAccount.slice(-4)}`;
  const receiverName = transaction.receiverName?.trim();
  const recipient = receiverName ? `${receiverName} · ${maskedAccount}` : maskedAccount;
  const date = `${receiptDate.format(new Date(transaction.createdAt))} IST`;
  const reference = transaction.id;

  useEffect(() => {
    heading.current?.focus();
  }, []);

  function makeImage() {
    return createReceiptImage({ amount, recipient, date, reference });
  }

  function downloadReceipt() {
    try {
      downloadImage(makeImage());
      setFeedback("Receipt download started.");
    } catch {
      setFeedback("Couldn’t download the receipt. Please try again.");
    }
  }

  async function shareReceipt() {
    setIsSharing(true);
    setFeedback("");
    try {
      const image = makeImage();
      const shareData = { title: "CA Bank transfer receipt", files: [image] };
      if (navigator.share && navigator.canShare?.(shareData)) {
        await navigator.share(shareData);
      } else {
        downloadImage(image);
        setFeedback("Receipt download started. You can share the PNG file.");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setFeedback("Couldn’t share the receipt. Use Download receipt to save a copy.");
      }
    } finally {
      setIsSharing(false);
    }
  }

  return (
    <section aria-labelledby="transfer-receipt-title" className="space-y-5">
      <div className="space-y-3 rounded-xl bg-emerald-50 p-5 text-center">
        <span aria-hidden="true" className="mx-auto flex size-11 items-center justify-center rounded-full bg-emerald-100 text-xl font-semibold text-emerald-800">✓</span>
        <h3 ref={heading} tabIndex={-1} id="transfer-receipt-title" className="font-semibold text-emerald-900 outline-none">
          Transfer successful
        </h3>
        <p className="break-words text-3xl font-semibold tracking-tight tabular-nums text-slate-950">{amount}</p>
      </div>
      <dl className="space-y-3 text-sm">
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
          <dt className="text-slate-600">Recipient</dt>
          <dd className="break-words font-medium">
            {receiverName && <span className="block">{receiverName}</span>}
            {maskedAccount}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
          <dt className="text-slate-600">Date</dt><dd className="font-medium">{date}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
          <dt className="text-slate-600">Transfer reference</dt><dd className="break-all font-medium">{reference}</dd>
        </div>
      </dl>
      <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4">
        <Button disabled={isSharing} onClick={shareReceipt}>Share receipt</Button>
        <Button variant="outline" disabled={isSharing} onClick={downloadReceipt}>Download receipt</Button>
        <Button variant="outline" disabled={isSharing} onClick={onDone}>Send another transfer</Button>
      </div>
      {feedback && <p role="status" className="text-sm text-slate-600">{feedback}</p>}
    </section>
  );
}
