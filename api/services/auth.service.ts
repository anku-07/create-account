import axiosInstance from "../axios/axios-instance";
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
  const response = await axiosInstance.post(endPoints.auth.login, data);
  return response.data;
};

export const userProfile = async () => {
  const response = await axiosInstance.get(endPoints.auth.profile);
  return response.data.data;
};

export const logoutUser = async () => {
  const response = await axiosInstance.post(endPoints.auth.logout);
  return response.data;
};
