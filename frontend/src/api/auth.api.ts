import axiosInstance from '@/api/axiosInstance';
import type { User } from '@/types';

interface AuthResponse {
  success: boolean;
  message: string;
  data: { user: User; token: string };
}

export const loginApi = async (email: string, password: string) => {
  const res = await axiosInstance.post<AuthResponse>('/auth/login', { email, password });
  return res.data;
};

export const registerApi = async (name: string, email: string, password: string) => {
  const res = await axiosInstance.post<AuthResponse>('/auth/register', { name, email, password });
  return res.data;
};
