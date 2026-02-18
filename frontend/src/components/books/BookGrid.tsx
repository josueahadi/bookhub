import { Box, Grid, Typography } from '@mui/material';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import BookCard from '@/components/books/BookCard';
import BookCardSkeleton from '@/components/books/BookCardSkeleton';
import type { Book } from '@/types';

const SKELETON_COUNT = 8;

interface BookGridProps {
  books: Book[];
  loading?: boolean;
}

const BookGrid = ({ books, loading = false }: BookGridProps) => {
  if (loading) {
    return (
      <Grid container spacing={3}>
        {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
          <Grid key={i} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
            <BookCardSkeleton />
          </Grid>
        ))}
      </Grid>
    );
  }

  if (books.length === 0) {
    return (
      <Box textAlign="center" py={8} px={2}>
        <MenuBookIcon sx={{ fontSize: 64, color: 'grey.300', mb: 2 }} />
        <Typography variant="h6" color="text.secondary" gutterBottom>
          No books found
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Try adjusting your filters or search terms.
        </Typography>
      </Box>
    );
  }

  return (
    <Grid container spacing={3}>
      {books.map((book) => (
        <Grid key={book._id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <BookCard book={book} />
        </Grid>
      ))}
    </Grid>
  );
};

export default BookGrid;
