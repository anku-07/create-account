import { isAxiosError } from "axios";
import axiosInstance from "../axios/axios-instance";
import { withSessionRefresh } from "../axios/with-session-refresh";
import { endPoints } from "../endpoints/endpoints";

export interface BankAccount {
  id: string;
  userId: string;
  accountNumber: string;
  upiId: string;
  balance: number;
  balanceInRupees: number;
  status: "active" | "blocked";
  createdAt: string;
  updatedAt: string;
  upiUri: string;
  qrCode: string;
}

interface AccountResponse {
  data: { account: BankAccount };
}

type AccountQr = Pick<BankAccount, "accountNumber" | "upiId" | "upiUri" | "qrCode">;
type AccountWithoutQr = Omit<BankAccount, "upiUri" | "qrCode">;

type AccountBalance = Pick<
  BankAccount,
  "accountNumber" | "upiId" | "balance" | "balanceInRupees" | "status"
>;

export async function getMyAccount(signal?: AbortSignal) {
  try {
    const response = await withSessionRefresh(() =>
      axiosInstance.get<AccountResponse>(endPoints.accounts.me, { signal }),
    );
    return response.data.data.account;
  } catch (error) {
    if (isAxiosError(error)) {
      const message = error.response?.data?.message;
      if (
        error.config?.url === endPoints.accounts.me &&
        error.response?.status === 404 &&
        message === "Bank account not found"
      ) {
        return null;
      }
      if (typeof message === "string" && message) throw new Error(message);
    }
    throw error;
  }
}

export async function createAccount() {
  try {
    const response = await withSessionRefresh(() =>
      axiosInstance.post<AccountResponse>(endPoints.accounts.create),
    );
    return response.data.data.account;
  } catch (error) {
    if (!isAxiosError(error)) throw error;

    const status = error.response?.status;
    if (error.config?.url === endPoints.accounts.create &&
        (status === 409 || status === undefined || status >= 500)) {
      // The server may have opened the account before the response was lost.
      const existingAccount = await getMyAccount();
      if (existingAccount) return existingAccount;
    }

    const message = error.response?.data?.message;
    if (typeof message === "string" && message) throw new Error(message);
    throw error;
  }
}

async function accountRequest<T>(request: () => Promise<T>) {
  try {
    return await withSessionRefresh(request);
  } catch (error) {
    if (isAxiosError(error)) {
      const message = error.response?.data?.message;
      if (typeof message === "string" && message) throw new Error(message, { cause: error });
    }
    throw error;
  }
}

export async function getAccountBalance() {
  const response = await accountRequest(() =>
    axiosInstance.get<{ data: AccountBalance }>(endPoints.accounts.balance),
  );
  return response.data.data;
}

export async function generateAccountQr(amount?: string) {
  const response = await accountRequest(() =>
    axiosInstance.get<{ data: AccountQr }>(endPoints.accounts.qr, {
      params: { amount },
    }),
  );
  return response.data.data;
}

export async function changeAccountStatus(status: BankAccount["status"]) {
  const response = await accountRequest(() =>
    axiosInstance.patch<{ data: { account: AccountWithoutQr } }>(endPoints.accounts.status, { status }),
  );
  return response.data.data.account;
}
