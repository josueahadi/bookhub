import { useEffect } from 'react';
import { Box, Container, IconButton, Tooltip, Typography } from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchBooks } from '@/store/slices/booksSlice';
import { toggleFilterPanel } from '@/store/slices/uiSlice';
import FilterPanel from '@/components/filters/FilterPanel';
import BookGrid from '@/components/books/BookGrid';
import Pagination from '@/components/common/Pagination';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ErrorMessage from '@/components/common/ErrorMessage';

const HomePage = () => {
  const dispatch = useAppDispatch();
  const { books, loading, error, total, totalPages, page } = useAppSelector((s) => s.books);
  const filter = useAppSelector((s) => s.filter);

  useEffect(() => {
    dispatch(
      fetchBooks({
        page: filter.page,
        limit: filter.limit,
        search: filter.searchQuery || undefined,
        genre: filter.selectedGenres.length ? filter.selectedGenres.join(',') : undefined,
        author: filter.selectedAuthor || undefined,
        sortBy: filter.sortBy,
        sortOrder: filter.sortOrder,
        startDate: filter.startDate || undefined,
        endDate: filter.endDate || undefined,
        minRating: filter.minRating || undefined,
        maxRating: filter.maxRating < 5 ? filter.maxRating : undefined,
      })
    );
  }, [dispatch, filter]);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Typography variant="h4" fontWeight={700}>
          Discover Books
        </Typography>
        <Tooltip title="Filters">
          <IconButton
            onClick={() => dispatch(toggleFilterPanel())}
            sx={{ display: { md: 'none' } }}
          >
            <FilterListIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <Box display="flex" gap={3}>
        {/* Desktop sidebar */}
        <Box sx={{ width: 260, flexShrink: 0, display: { xs: 'none', md: 'block' } }}>
          <FilterPanel />
        </Box>

        {/* Main content */}
        <Box flex={1} minWidth={0}>
          {loading && <LoadingSpinner />}
          {error && <ErrorMessage message={error} />}
          {!loading && !error && (
            <>
              <Typography variant="body2" color="text.secondary" mb={2}>
                {total} {total === 1 ? 'book' : 'books'} found
              </Typography>
              <BookGrid books={books} />
              <Pagination page={page} totalPages={totalPages} />
            </>
          )}
        </Box>
      </Box>

      {/* Mobile drawer (rendered inside FilterPanel) */}
      <FilterPanel />
    </Container>
  );
};

export default HomePage;
