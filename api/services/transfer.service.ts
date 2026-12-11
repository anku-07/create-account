import { isAxiosError } from "axios";
import axiosInstance from "../axios/axios-instance";
import { withSessionRefresh } from "../axios/with-session-refresh";
import { endPoints } from "../endpoints/endpoints";

export interface TransferPayload {
  sourceId: string;
  beneficiaryId: string;
  amount: number;
  note?: string;
}

export interface TransferDetails {
  id: string;
  amount: number;
  currency: "INR";
  status: "completed";
  direction: "debit" | "credit";
  sourceAccountLast4: string;
  destinationAccountLast4: string;
  note: string | null;
  createdAt: string;
}

interface TransferResult {
  transfer: TransferDetails;
  account: { id: string; balance: number };
}

export class TransferRejectedError extends Error {
  constructor(message: string, public readonly status: number, cause: unknown) {
    super(message, { cause });
  }
}

export async function submitTransfer({ payload, key }: { payload: TransferPayload; key: string }) {
  const endpoint = endPoints.transfers.create;
  try {
    const response = await withSessionRefresh(() =>
      axiosInstance.post<{ data: TransferResult }>(endpoint, payload, {
        headers: { "Idempotency-Key": key },
      }),
    );
    const result = response.data.data;
    if (!result?.transfer?.id) throw new Error("The transfer response did not include a receipt.");
    return result;
  } catch (error) {
    if (isAxiosError(error) && error.config?.url === endpoint && error.response &&
        [400, 403, 404, 409].includes(error.response.status)) {
      const message = error.response.data?.message;
      throw new TransferRejectedError(
        typeof message === "string" && message ? message : "The transfer was declined.",
        error.response.status,
        error,
      );
    }
    throw error;
  }
}

export async function getTransferReceipt(id: string, signal: AbortSignal) {
  const endpoint = endPoints.transfers.byId(id);
  try {
    const response = await withSessionRefresh(() =>
      axiosInstance.get<{ data: { transfer: TransferDetails } }>(endpoint, { signal }),
    );
    return response.data.data.transfer;
  } catch (error) {
    if (isAxiosError(error) && error.config?.url === endpoint && error.response?.status === 404) return null;
    throw error;
  }
}
