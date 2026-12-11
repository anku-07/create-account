import { isAxiosError } from "axios";
import axiosInstance from "../axios/axios-instance";
import { withSessionRefresh } from "../axios/with-session-refresh";
import { endPoints } from "../endpoints/endpoints";

export interface Beneficiary {
  id: string;
  nickname: string | null;
  recipient: {
    accountLast4: string;
    maskedName: string | null;
    status: "active" | "blocked";
  } | null;
  createdAt: string;
}

export class BeneficiaryLookupLimitError extends Error {
  constructor(public readonly retryAfterSeconds: number | null) {
    super("Too many account lookups. Try again shortly.");
  }
}

async function beneficiaryRequest<T>(request: () => Promise<T>) {
  try {
    return await withSessionRefresh(request);
  } catch (error) {
    if (!isAxiosError(error)) throw error;
    const message = error.response?.data?.message;
    if (typeof message === "string" && message) throw new Error(message, { cause: error });
    throw error;
  }
}

export async function listBeneficiaries(signal: AbortSignal) {
  const response = await beneficiaryRequest(() =>
    axiosInstance.get<{ data: { beneficiaries: Beneficiary[] } }>(endPoints.beneficiaries.list, { signal }),
  );
  return response.data.data.beneficiaries;
}

export async function addBeneficiary(payload: { accountNumber: string; nickname?: string }) {
  const response = await beneficiaryRequest(async () => {
    try {
      return await axiosInstance.post<{ data: { beneficiary: Beneficiary } }>(endPoints.beneficiaries.list, payload);
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 429) {
        const header = String(error.response.headers["retry-after"] ?? "").trim();
        const seconds = /^\d+$/.test(header) ? Number(header) : NaN;
        throw new BeneficiaryLookupLimitError(Number.isSafeInteger(seconds) ? seconds : null);
      }
      throw error;
    }
  });
  return response.data.data.beneficiary;
}

export async function removeBeneficiary(id: string) {
  await beneficiaryRequest(() => axiosInstance.delete(endPoints.beneficiaries.byId(id)));
}
