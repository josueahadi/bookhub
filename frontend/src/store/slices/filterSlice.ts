import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface FilterState {
  searchQuery: string;
  selectedGenres: string[];
  selectedAuthor: string;
  sortBy: 'publishedDate' | 'rating' | 'readCount' | 'createdAt' | 'title';
  sortOrder: 'asc' | 'desc';
  startDate: string;
  endDate: string;
  minRating: number;
  maxRating: number;
  page: number;
  limit: number;
}

const initialState: FilterState = {
  searchQuery: '',
  selectedGenres: [],
  selectedAuthor: '',
  sortBy: 'createdAt',
  sortOrder: 'desc',
  startDate: '',
  endDate: '',
  minRating: 0,
  maxRating: 5,
  page: 1,
  limit: 12,
};

const filterSlice = createSlice({
  name: 'filter',
  initialState,
  reducers: {
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
      // Reset to page 1 whenever filters change so results aren't stale
      state.page = 1;
    },
    toggleGenre(state, action: PayloadAction<string>) {
      const genre = action.payload;
      const idx = state.selectedGenres.indexOf(genre);
      if (idx === -1) {
        state.selectedGenres.push(genre);
      } else {
        state.selectedGenres.splice(idx, 1);
      }
      state.page = 1;
    },
    setSelectedAuthor(state, action: PayloadAction<string>) {
      state.selectedAuthor = action.payload;
      state.page = 1;
    },
    setSortBy(state, action: PayloadAction<FilterState['sortBy']>) {
      state.sortBy = action.payload;
      state.page = 1;
    },
    setSortOrder(state, action: PayloadAction<'asc' | 'desc'>) {
      state.sortOrder = action.payload;
      state.page = 1;
    },
    setDateRange(state, action: PayloadAction<{ startDate: string; endDate: string }>) {
      state.startDate = action.payload.startDate;
      state.endDate = action.payload.endDate;
      state.page = 1;
    },
    setRatingRange(state, action: PayloadAction<{ minRating: number; maxRating: number }>) {
      state.minRating = action.payload.minRating;
      state.maxRating = action.payload.maxRating;
      state.page = 1;
    },
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    setLimit(state, action: PayloadAction<number>) {
      state.limit = action.payload;
      state.page = 1;
    },
    resetFilters() {
      return initialState;
    },
  },
});

export const {
  setSearchQuery,
  toggleGenre,
  setSelectedAuthor,
  setSortBy,
  setSortOrder,
  setDateRange,
  setRatingRange,
  setPage,
  setLimit,
  resetFilters,
} = filterSlice.actions;

export default filterSlice.reducer;
