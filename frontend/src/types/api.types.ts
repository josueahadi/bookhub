import type { Book } from './book.types';

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  message: string;
}

export interface InsightsData {
  totalReads: number;
  readCountPerBook: { bookId: string; title: string; readCount: number }[];
  top5MostRead: Book[];
  bottom5LeastRead: Book[];
  recentlyAdded: Book[];
}
