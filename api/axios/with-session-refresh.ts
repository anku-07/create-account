import { isAxiosError } from "axios";
import axiosInstance from "./axios-instance";
import { endPoints } from "../endpoints/endpoints";

export class SessionExpiredError extends Error {
  constructor() {
    super("Your session has expired. Sign in again.");
  }
}

let refreshRequest: Promise<void> | undefined;

async function refreshSession() {
  try {
    await axiosInstance.post(endPoints.auth.refresh);
  } catch (error) {
    if (isAxiosError(error) && [400, 401].includes(error.response?.status ?? 0)) {
      throw new SessionExpiredError();
    }
    throw error;
  }
}

export async function withSessionRefresh<T>(request: () => Promise<T>): Promise<T> {
  try {
    return await request();
  } catch (error) {
    if (!isAxiosError(error) || error.response?.status !== 401) throw error;
  }

  refreshRequest ??= refreshSession().finally(() => {
    refreshRequest = undefined;
  });
  await refreshRequest;

  try {
    return await request();
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) {
      throw new SessionExpiredError();
    }
    throw error;
  }
}
