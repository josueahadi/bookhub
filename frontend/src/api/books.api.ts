import axiosInstance from '@/api/axiosInstance';
import type { Book, BookFormData, PaginatedResponse, ApiResponse } from '@/types';

export interface BooksQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  genre?: string;
  author?: string;
  sortBy?: string;
  sortOrder?: string;
  startDate?: string;
  endDate?: string;
  minRating?: number;
  maxRating?: number;
}

export const fetchBooksApi = async (params: BooksQueryParams) => {
  const res = await axiosInstance.get<PaginatedResponse<Book>>('/books', { params });
  return res.data;
};

export const fetchBookByIdApi = async (id: string) => {
  const res = await axiosInstance.get<ApiResponse<Book>>(`/books/${id}`);
  return res.data;
};

export const createBookApi = async (data: BookFormData) => {
  const res = await axiosInstance.post<ApiResponse<Book>>('/books', data);
  return res.data;
};

export const updateBookApi = async (id: string, data: Partial<BookFormData>) => {
  const res = await axiosInstance.put<ApiResponse<Book>>(`/books/${id}`, data);
  return res.data;
};

export const deleteBookApi = async (id: string) => {
  const res = await axiosInstance.delete<{ success: boolean; message: string }>(`/books/${id}`);
  return res.data;
};
