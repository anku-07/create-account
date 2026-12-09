import { isAxiosError } from "axios";
import axiosInstance from "../axios/axios-instance";
import { withSessionRefresh } from "../axios/with-session-refresh";
import { endPoints } from "../endpoints/endpoints";
import { getAccountBalance, type BankAccount } from "./account.service";

type TransactionBalance = Pick<BankAccount, "accountNumber" | "balance" | "balanceInRupees">;

interface TransactionResult {
  account: TransactionBalance;
  transaction: { id: string; amount: number; createdAt: string; receiverName?: string | null };
}

export type TransactionType = "deposit" | "transfer";

export interface TransactionHistoryFilters {
  type?: TransactionType;
  startDate?: string;
  endDate?: string;
  limit: number;
}

export interface TransactionHistoryEntry {
  id: string;
  type: TransactionType;
  amount: number;
  status: string;
  createdAt: string;
  direction: "debit" | "credit";
}

interface TransactionHistoryResult {
  transactions: TransactionHistoryEntry[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

class TransactionUnconfirmedError extends Error {}

async function postTransaction(
  operation: "deposit" | "transfer",
  payload: { amount: number; toAccountNumber?: string },
) {
  try {
    const response = await withSessionRefresh(() =>
      axiosInstance.post<{ data: TransactionResult }>(
        endPoints.transactions[operation],
        payload,
      ),
    );
    return response.data.data;
  } catch (error) {
    if (!isAxiosError(error)) throw error;

    if (!error.response || error.response.status >= 500) {
      throw new TransactionUnconfirmedError(`We couldn’t confirm the ${operation}. Refresh your balance before trying again.`, { cause: error });
    }

    const message = error.response.data?.message;
    throw new Error(typeof message === "string" && message ? message : `The ${operation} could not be completed.`, { cause: error });
  }
}

export async function getTransactionHistory(filters: TransactionHistoryFilters & { page: number }, signal: AbortSignal) {
  try {
    const response = await withSessionRefresh(() =>
      axiosInstance.get<{ data: TransactionHistoryResult }>(endPoints.transactions.history, {
        params: filters,
        signal,
      }),
    );
    return response.data.data;
  } catch (error) {
    if (!isAxiosError(error)) throw error;

    const message = error.response?.data?.message;
    if (error.response?.status === 404 && message === "Bank account not found") return null;
    if (typeof message === "string" && message) throw new Error(message, { cause: error });
    throw error;
  }
}

export function depositMoney(amount: number) {
  return postTransaction("deposit", { amount });
}

export async function transferMoney(payment: { toAccountNumber: string; amount: number }) {
  try {
    const { account, transaction } = await postTransaction("transfer", payment);
    return { outcome: "completed" as const, account, transaction };
  } catch (error) {
    if (!(error instanceof TransactionUnconfirmedError)) throw error;

    const account = await getAccountBalance().catch(() => null);
    return { outcome: "unconfirmed" as const, account };
  }
}
