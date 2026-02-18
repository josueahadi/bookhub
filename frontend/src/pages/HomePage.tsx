import { useEffect, useMemo } from 'react';
import { Badge, Box, Container, IconButton, Tooltip, Typography } from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchBooks } from '@/store/slices/booksSlice';
import { toggleFilterPanel } from '@/store/slices/uiSlice';
import FilterPanel from '@/components/filters/FilterPanel';
import BookGrid from '@/components/books/BookGrid';
import Pagination from '@/components/common/Pagination';
import ErrorMessage from '@/components/common/ErrorMessage';

const HomePage = () => {
  const dispatch = useAppDispatch();
  const { books, loading, error, total, totalPages, page } = useAppSelector((s) => s.books);
  const filter = useAppSelector((s) => s.filter);

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filter.searchQuery?.trim()) n += 1;
    n += filter.selectedGenres.length;
    if (filter.selectedAuthor?.trim()) n += 1;
    if (filter.startDate || filter.endDate) n += 1;
    if (filter.minRating > 0 || filter.maxRating < 5) n += 1;
    return n;
  }, [
    filter.searchQuery,
    filter.selectedGenres,
    filter.selectedAuthor,
    filter.startDate,
    filter.endDate,
    filter.minRating,
    filter.maxRating,
  ]);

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
      <Box
        sx={{
          background:
            'linear-gradient(135deg, rgba(44, 95, 79, 0.06) 0%, rgba(196, 92, 38, 0.04) 100%)',
          borderRadius: 2,
          p: 3,
          mb: 3,
        }}
      >
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
          gap={2}
        >
          <Box>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              Discover your next read
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Browse by genre, author, or search—then pick a book to explore.
            </Typography>
          </Box>
          <Tooltip title={activeFilterCount ? `${activeFilterCount} filter(s) active` : 'Filters'}>
            <Badge
              badgeContent={activeFilterCount > 0 ? activeFilterCount : undefined}
              color="primary"
            >
              <IconButton
                onClick={() => dispatch(toggleFilterPanel())}
                sx={{ display: { md: 'none' } }}
              >
                <FilterListIcon />
              </IconButton>
            </Badge>
          </Tooltip>
        </Box>
      </Box>

      <Box display="flex" gap={3}>
        <Box sx={{ width: 260, flexShrink: 0, display: { xs: 'none', md: 'block' } }}>
          <FilterPanel />
        </Box>

        <Box flex={1} minWidth={0}>
          {error && <ErrorMessage message={error} />}
          {!error && (
            <>
              {!loading && (
                <Typography variant="body2" color="text.secondary" mb={2}>
                  {total} {total === 1 ? 'book' : 'books'} found
                </Typography>
              )}
              <BookGrid books={books} loading={loading} />
              {!loading && (
                <Box sx={{ mt: 4, mb: 6 }}>
                  <Pagination page={page} totalPages={totalPages} />
                </Box>
              )}
            </>
          )}
        </Box>
      </Box>
    </Container>
  );
};

export default HomePage;
