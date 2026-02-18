import { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Button,
  Container,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchBooks, createBook, updateBook, deleteBook } from '@/store/slices/booksSlice';
import { showSnackbar } from '@/store/slices/uiSlice';
import type { Book, BookFormData } from '@/types';
import BookForm from '@/components/books/BookForm';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ErrorMessage from '@/components/common/ErrorMessage';

const AdminBooksPage = () => {
  const dispatch = useAppDispatch();
  const { books, loading, error } = useAppSelector((s) => s.books);

  const [formOpen, setFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Book | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    dispatch(fetchBooks({ page: 1, limit: 100 }));
  }, [dispatch]);

  const openCreate = () => {
    setEditingBook(null);
    setFormOpen(true);
  };

  const openEdit = (book: Book) => {
    setEditingBook(book);
    setFormOpen(true);
  };

  const handleFormSubmit = useCallback(
    async (data: BookFormData) => {
      setSaving(true);
      try {
        if (editingBook) {
          await dispatch(updateBook({ id: editingBook._id, data })).unwrap();
          dispatch(showSnackbar({ message: 'Book updated successfully.', severity: 'success' }));
        } else {
          await dispatch(createBook(data)).unwrap();
          dispatch(showSnackbar({ message: 'Book created successfully.', severity: 'success' }));
        }
        setFormOpen(false);
      } catch (err: unknown) {
        const msg = typeof err === 'string' ? err : 'Operation failed.';
        dispatch(showSnackbar({ message: msg, severity: 'error' }));
      } finally {
        setSaving(false);
      }
    },
    [dispatch, editingBook]
  );

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await dispatch(deleteBook(deleteTarget._id)).unwrap();
      dispatch(showSnackbar({ message: 'Book deleted.', severity: 'success' }));
    } catch (err: unknown) {
      const msg = typeof err === 'string' ? err : 'Delete failed.';
      dispatch(showSnackbar({ message: msg, severity: 'error' }));
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }, [dispatch, deleteTarget]);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Typography variant="h4" fontWeight={700}>
          Manage Books
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
          Add Book
        </Button>
      </Box>

      {loading && <LoadingSpinner />}
      {error && <ErrorMessage message={error} />}

      {!loading && !error && (
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
            maxHeight: 'calc(100vh - 280px)',
          }}
        >
          <Table stickyHeader size="medium">
            <TableHead>
              <TableRow>
                <TableCell sx={{ py: 2, fontWeight: 700, bgcolor: 'background.paper' }}>
                  Title
                </TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, bgcolor: 'background.paper' }}>
                  Author
                </TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, bgcolor: 'background.paper' }}>
                  Genre
                </TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, bgcolor: 'background.paper' }}>
                  Rating
                </TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, bgcolor: 'background.paper' }}>
                  Reads
                </TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, bgcolor: 'background.paper' }}>
                  Published
                </TableCell>
                <TableCell
                  align="right"
                  sx={{ py: 2, fontWeight: 700, bgcolor: 'background.paper' }}
                >
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {books.map((book) => (
                <TableRow key={book._id} hover sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                  <TableCell sx={{ py: 1.75 }}>
                    <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 200 }}>
                      {book.title}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ py: 1.75 }}>
                    <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                      {book.author}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ py: 1.75 }}>{book.genre.join(', ')}</TableCell>
                  <TableCell sx={{ py: 1.75 }}>{book.rating.toFixed(1)}</TableCell>
                  <TableCell sx={{ py: 1.75 }}>{book.readCount.toLocaleString()}</TableCell>
                  <TableCell sx={{ py: 1.75 }}>
                    {new Date(book.publishedDate).getFullYear()}
                  </TableCell>
                  <TableCell align="right" sx={{ py: 1.75 }}>
                    <Tooltip title="Edit">
                      <IconButton size="small" onClick={() => openEdit(book)} sx={{ mr: 0.5 }}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton size="small" color="error" onClick={() => setDeleteTarget(book)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
              {books.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">No books found.</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <BookForm
        open={formOpen}
        book={editingBook}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
        isLoading={saving}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Book"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </Container>
  );
};

export default AdminBooksPage;
