import { isAxiosError } from "axios";
import axiosInstance from "../axios/axios-instance";
import { withSessionRefresh } from "../axios/with-session-refresh";
import { endPoints } from "../endpoints/endpoints";

export interface TransactionNotification {
  id: string;
  type: "deposit" | "transfer";
  direction: "debit" | "credit";
  title: string;
  amount: number;
  senderName: string | null;
  receiverName: string | null;
  createdAt: string;
  readAt: string | null;
}

async function notificationRequest<T>(request: () => Promise<T>) {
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

export async function getNotifications(signal: AbortSignal) {
  const response = await notificationRequest(() =>
    axiosInstance.get<{ data: { notifications: TransactionNotification[] } }>(
      endPoints.notifications.list,
      { signal },
    ),
  );
  return response.data.data.notifications;
}

export async function markNotificationRead(id: string) {
  const response = await notificationRequest(() =>
    axiosInstance.patch<{ data: { notification: TransactionNotification } }>(endPoints.notifications.read(id)),
  );
  return response.data.data.notification;
}

export function openNotificationStream() {
  const url = axiosInstance.getUri({ url: endPoints.notifications.stream });
  return new EventSource(url, { withCredentials: true });
}
