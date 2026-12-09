import { useState, type FormEvent } from "react";
import type { TransactionHistoryFilters } from "@/api/services/transaction.service";
import Button from "../common-components/Button";
import CommonInput from "../common-components/CommonInput";

export const defaultHistoryFilters: TransactionHistoryFilters = { limit: 20 };

export default function HistoryFilters({ onApply }: {
  onApply: (filters: TransactionHistoryFilters) => void;
}) {
  const [dateError, setDateError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const type = fields.get("type");
    const startDate = String(fields.get("startDate") || "");
    const endDate = String(fields.get("endDate") || "");
    const limit = Number(fields.get("limit"));

    if (startDate && endDate && startDate > endDate) {
      setDateError("End date must be on or after the start date.");
      return;
    }

    setDateError("");
    onApply({
      type: type === "deposit" || type === "transfer" ? type : undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      limit,
    });
  }

  const selectClass = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-blue-700";

  return (
    <form
      onSubmit={handleSubmit}
      onReset={() => {
        setDateError("");
        onApply(defaultHistoryFilters);
      }}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
    >
      <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
          Type
          <select name="type" className={selectClass}>
            <option value="">All transactions</option>
            <option value="deposit">Deposits</option>
            <option value="transfer">Transfers</option>
          </select>
        </label>
        <CommonInput label="Start date (UTC)" name="startDate" type="date" onChange={() => setDateError("")} />
        <CommonInput label="End date (UTC)" name="endDate" type="date" error={dateError} onChange={() => setDateError("")} />
        <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
          Rows per page
          <select name="limit" defaultValue={defaultHistoryFilters.limit} className={selectClass}>
            <option value="20">20</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Apply filters</Button>
        <Button type="reset" variant="outline">Clear filters</Button>
      </div>
    </form>
  );
}
