import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Grid,
  IconButton,
  Rating,
  Tooltip,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchBookById, clearSelectedBook, updateBook } from '@/store/slices/booksSlice';
import { showSnackbar } from '@/store/slices/uiSlice';
import { useAuth } from '@/hooks/useAuth';
import BookForm from '@/components/books/BookForm';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ErrorMessage from '@/components/common/ErrorMessage';
import type { BookFormData } from '@/types';

const BookDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { selectedBook: book, loading, error } = useAppSelector((s) => s.books);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) dispatch(fetchBookById(id));
    return () => {
      dispatch(clearSelectedBook());
    };
  }, [id, dispatch]);

  const handleEditSubmit = useCallback(
    async (data: BookFormData) => {
      if (!book) return;
      setSaving(true);
      try {
        await dispatch(updateBook({ id: book._id, data })).unwrap();
        dispatch(showSnackbar({ message: 'Book updated successfully.', severity: 'success' }));
        setEditOpen(false);
        if (id) dispatch(fetchBookById(id));
      } catch (err: unknown) {
        const msg = typeof err === 'string' ? err : 'Failed to update book.';
        dispatch(showSnackbar({ message: msg, severity: 'error' }));
      } finally {
        setSaving(false);
      }
    },
    [dispatch, book, id]
  );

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
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)}>
          Back
        </Button>
        {isAdmin() && (
          <Tooltip title="Edit book">
            <IconButton color="primary" onClick={() => setEditOpen(true)}>
              <EditIcon />
            </IconButton>
          </Tooltip>
        )}
      </Box>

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

      {isAdmin() && (
        <BookForm
          open={editOpen}
          book={book}
          onClose={() => setEditOpen(false)}
          onSubmit={handleEditSubmit}
          isLoading={saving}
        />
      )}
    </Container>
  );
};

export default BookDetailPage;
