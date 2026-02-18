import axiosInstance from '@/api/axiosInstance';
import type { ApiResponse, InsightsData } from '@/types';

export const fetchInsightsApi = async () => {
  const res = await axiosInstance.get<ApiResponse<InsightsData>>('/books/insights');
  return res.data;
};
