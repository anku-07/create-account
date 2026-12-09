import { isAxiosError } from "axios";
import axiosInstance from "../axios/axios-instance";
import { withSessionRefresh } from "../axios/with-session-refresh";
import { endPoints } from "../endpoints/endpoints";

interface IRegisterData {
  name: string;
  email: string;
  password: string;
}

interface ILoginData {
  email: string;
  password: string;
}

export const registerUser = async (data: IRegisterData) => {
  const response = await axiosInstance.post(endPoints.auth.register, data);
  return response.data;
};

export const loginUser = async (data: ILoginData) => {
  try {
    const response = await axiosInstance.post(endPoints.auth.login, data);
    return response.data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) {
      throw new Error("Invalid email or password.", { cause: error });
    }
    throw new Error("Unable to sign in. Please try again.", { cause: error });
  }
};

export const userProfile = async () => {
  const response = await withSessionRefresh(() => axiosInstance.get(endPoints.auth.profile));
  return response.data.data;
};

export const logoutUser = async () => {
  const response = await axiosInstance.post(endPoints.auth.logout);
  return response.data;
};
