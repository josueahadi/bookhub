import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Button, Chip, Container, Divider, Grid, Rating, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchBookById, clearSelectedBook } from '@/store/slices/booksSlice';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ErrorMessage from '@/components/common/ErrorMessage';

const BookDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { selectedBook: book, loading, error } = useAppSelector((s) => s.books);

  useEffect(() => {
    if (id) dispatch(fetchBookById(id));
    return () => {
      dispatch(clearSelectedBook());
    };
  }, [id, dispatch]);

  if (loading) return <LoadingSpinner />;
  if (error)
    return (
      <Container sx={{ py: 4 }}>
        <ErrorMessage message={error} />
      </Container>
    );
  if (!book) return null;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mb: 3 }}>
        Back
      </Button>

      <Grid container spacing={4}>
        {/* Cover */}
        <Grid size={{ xs: 12, sm: 4, md: 3 }}>
          {book.coverImage ? (
            <Box
              component="img"
              src={book.coverImage}
              alt={book.title}
              sx={{ width: '100%', borderRadius: 2, boxShadow: 3 }}
            />
          ) : (
            <Box
              height={350}
              display="flex"
              alignItems="center"
              justifyContent="center"
              bgcolor="grey.100"
              borderRadius={2}
            >
              <MenuBookIcon sx={{ fontSize: 80, color: 'grey.400' }} />
            </Box>
          )}
        </Grid>

        {/* Details */}
        <Grid size={{ xs: 12, sm: 8, md: 9 }}>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            {book.title}
          </Typography>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            by {book.author}
          </Typography>

          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <Rating value={book.rating} precision={0.1} readOnly />
            <Typography variant="body2" color="text.secondary">
              {book.rating.toFixed(1)} / 5
            </Typography>
          </Box>

          <Box display="flex" flexWrap="wrap" gap={0.75} mb={3}>
            {book.genre.map((g) => (
              <Chip key={g} label={g} color="primary" variant="outlined" size="small" />
            ))}
          </Box>

          <Typography variant="body1" sx={{ mb: 2 }}>
            {book.description}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Grid container spacing={2}>
            {[
              { label: 'Published', value: new Date(book.publishedDate).getFullYear() },
              { label: 'Pages', value: book.pages },
              { label: 'Language', value: book.language },
              { label: 'ISBN', value: book.isbn || '—' },
              { label: 'Times Read', value: book.readCount.toLocaleString() },
            ].map(({ label, value }) => (
              <Grid key={label} size={{ xs: 6, sm: 4 }}>
                <Typography variant="caption" color="text.secondary" display="block">
                  {label}
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {value}
                </Typography>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>
    </Container>
  );
};

export default BookDetailPage;
