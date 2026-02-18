import { Grid, Typography } from '@mui/material';
import BookCard from '@/components/books/BookCard';
import type { Book } from '@/types';

interface BookGridProps {
  books: Book[];
}

const BookGrid = ({ books }: BookGridProps) => {
  if (books.length === 0) {
    return (
      <Typography color="text.secondary" textAlign="center" py={6}>
        No books found. Try adjusting your filters.
      </Typography>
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
