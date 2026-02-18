import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { Book, BookFormData, InsightsData } from '@/types';
import {
  fetchBooksApi,
  fetchBookByIdApi,
  createBookApi,
  updateBookApi,
  deleteBookApi,
  type BooksQueryParams,
} from '@/api/books.api';
import { fetchInsightsApi } from '@/api/insights.api';

interface BooksState {
  books: Book[];
  selectedBook: Book | null;
  insights: InsightsData | null;
  total: number;
  totalPages: number;
  page: number;
  limit: number;
  loading: boolean;
  error: string | null;
  insightsLoading: boolean;
  insightsError: string | null;
}

const initialState: BooksState = {
  books: [],
  selectedBook: null,
  insights: null,
  total: 0,
  totalPages: 1,
  page: 1,
  limit: 12,
  loading: false,
  error: null,
  insightsLoading: false,
  insightsError: null,
};

export const fetchBooks = createAsyncThunk(
  'books/fetchBooks',
  async (params: BooksQueryParams, { rejectWithValue }) => {
    try {
      return await fetchBooksApi(params);
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response: { data: { message: string } } }).response.data.message
          : 'Failed to fetch books.';
      return rejectWithValue(message);
    }
  }
);

export const fetchBookById = createAsyncThunk(
  'books/fetchBookById',
  async (id: string, { rejectWithValue }) => {
    try {
      const res = await fetchBookByIdApi(id);
      return res.data;
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response: { data: { message: string } } }).response.data.message
          : 'Failed to fetch book.';
      return rejectWithValue(message);
    }
  }
);

export const createBook = createAsyncThunk(
  'books/createBook',
  async (data: BookFormData, { rejectWithValue }) => {
    try {
      const res = await createBookApi(data);
      return res.data;
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response: { data: { message: string } } }).response.data.message
          : 'Failed to create book.';
      return rejectWithValue(message);
    }
  }
);

export const updateBook = createAsyncThunk(
  'books/updateBook',
  async ({ id, data }: { id: string; data: Partial<BookFormData> }, { rejectWithValue }) => {
    try {
      const res = await updateBookApi(id, data);
      return res.data;
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response: { data: { message: string } } }).response.data.message
          : 'Failed to update book.';
      return rejectWithValue(message);
    }
  }
);

export const deleteBook = createAsyncThunk(
  'books/deleteBook',
  async (id: string, { rejectWithValue }) => {
    try {
      await deleteBookApi(id);
      return id;
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response: { data: { message: string } } }).response.data.message
          : 'Failed to delete book.';
      return rejectWithValue(message);
    }
  }
);

export const fetchInsights = createAsyncThunk(
  'books/fetchInsights',
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetchInsightsApi();
      return res.data;
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response: { data: { message: string } } }).response.data.message
          : 'Failed to fetch insights.';
      return rejectWithValue(message);
    }
  }
);

const booksSlice = createSlice({
  name: 'books',
  initialState,
  reducers: {
    clearSelectedBook(state) {
      state.selectedBook = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetchBooks
    builder
      .addCase(fetchBooks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.loading = false;
        state.books = action.payload.data;
        state.total = action.payload.total;
        state.totalPages = action.payload.totalPages;
        state.page = action.payload.page;
        state.limit = action.payload.limit;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // fetchBookById
    builder
      .addCase(fetchBookById.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.selectedBook = null;
      })
      .addCase(fetchBookById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedBook = action.payload as Book;
      })
      .addCase(fetchBookById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // createBook
    builder
      .addCase(createBook.fulfilled, (state, action) => {
        state.books.unshift(action.payload as Book);
      })
      .addCase(createBook.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // updateBook
    builder
      .addCase(updateBook.fulfilled, (state, action) => {
        const updated = action.payload as Book;
        const idx = state.books.findIndex((b) => b._id === updated._id);
        if (idx !== -1) state.books[idx] = updated;
        if (state.selectedBook?._id === updated._id) state.selectedBook = updated;
      })
      .addCase(updateBook.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // deleteBook
    builder
      .addCase(deleteBook.fulfilled, (state, action) => {
        state.books = state.books.filter((b) => b._id !== action.payload);
      })
      .addCase(deleteBook.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // fetchInsights
    builder
      .addCase(fetchInsights.pending, (state) => {
        state.insightsLoading = true;
        state.insightsError = null;
      })
      .addCase(fetchInsights.fulfilled, (state, action) => {
        state.insightsLoading = false;
        state.insights = action.payload as InsightsData;
      })
      .addCase(fetchInsights.rejected, (state, action) => {
        state.insightsLoading = false;
        state.insightsError = action.payload as string;
      });
  },
});

export const { clearSelectedBook, clearError } = booksSlice.actions;
export default booksSlice.reducer;
