import { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormHelperText,
  Grid,
  MenuItem,
  TextField,
} from '@mui/material';
import type { Book, BookFormData } from '@/types';

const GENRES = [
  'Fiction',
  'Non-Fiction',
  'Science Fiction',
  'Fantasy',
  'Mystery',
  'Thriller',
  'Romance',
  'Horror',
  'Biography',
  'History',
  'Self-Help',
  'Psychology',
  'Philosophy',
  'Science',
  'Technology',
  'Business',
  'Economics',
  'Travel',
  'Poetry',
  'Children',
  'Young Adult',
  'Graphic Novel',
];

const LANGUAGES = ['English', 'French', 'Spanish', 'German', 'Arabic', 'Chinese', 'Japanese'];

const EMPTY_FORM: BookFormData = {
  title: '',
  author: '',
  genre: [],
  description: '',
  coverImage: '',
  publishedDate: '',
  rating: 0,
  isbn: '',
  pages: 0,
  language: 'English',
};

interface BookFormProps {
  open: boolean;
  book?: Book | null;
  onClose: () => void;
  onSubmit: (data: BookFormData) => void;
  isLoading?: boolean;
}

const bookToForm = (book: Book): BookFormData => ({
  title: book.title,
  author: book.author,
  genre: book.genre,
  description: book.description,
  coverImage: book.coverImage ?? '',
  publishedDate: book.publishedDate ? book.publishedDate.slice(0, 10) : '',
  rating: book.rating,
  isbn: book.isbn ?? '',
  pages: book.pages,
  language: book.language,
});

const BookForm = ({ open, book, onClose, onSubmit, isLoading = false }: BookFormProps) => {
  const [prevOpen, setPrevOpen] = useState(false);
  const [form, setForm] = useState<BookFormData>(EMPTY_FORM);
  const [genreError, setGenreError] = useState('');

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setForm(book ? bookToForm(book) : EMPTY_FORM);
      setGenreError('');
    }
  }

  const handleChange = (field: keyof BookFormData, value: BookFormData[keyof BookFormData]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const toggleGenre = (g: string) => {
    setGenreError('');
    setForm((prev) => ({
      ...prev,
      genre: prev.genre.includes(g) ? prev.genre.filter((x) => x !== g) : [...prev.genre, g],
    }));
  };

  const handleSubmit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    if (!form.genre.length) {
      setGenreError('Select at least one genre.');
      return;
    }
    onSubmit(form);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{book ? 'Edit Book' : 'Add New Book'}</DialogTitle>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Title"
                value={form.title}
                onChange={(e) => handleChange('title', e.target.value)}
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Author"
                value={form.author}
                onChange={(e) => handleChange('author', e.target.value)}
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Description"
                value={form.description}
                onChange={(e) => handleChange('description', e.target.value)}
                required
                fullWidth
                multiline
                rows={3}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Cover Image URL"
                value={form.coverImage}
                onChange={(e) => handleChange('coverImage', e.target.value)}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Published Date"
                type="date"
                value={form.publishedDate}
                onChange={(e) => handleChange('publishedDate', e.target.value)}
                required
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Rating (0–5)"
                type="number"
                value={form.rating}
                onChange={(e) => handleChange('rating', parseFloat(e.target.value) || 0)}
                required
                fullWidth
                slotProps={{ htmlInput: { min: 0, max: 5, step: 0.1 } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Pages"
                type="number"
                value={form.pages}
                onChange={(e) => handleChange('pages', parseInt(e.target.value, 10) || 0)}
                required
                fullWidth
                slotProps={{ htmlInput: { min: 1 } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                label="Language"
                value={form.language}
                onChange={(e) => handleChange('language', e.target.value)}
                required
                fullWidth
              >
                {LANGUAGES.map((lang) => (
                  <MenuItem key={lang} value={lang}>
                    {lang}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="ISBN"
                value={form.isbn}
                onChange={(e) => handleChange('isbn', e.target.value)}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Box mb={0.5} fontSize="0.875rem" color="text.secondary">
                Genres
              </Box>
              <Box display="flex" flexWrap="wrap" gap={0.75}>
                {GENRES.map((g) => (
                  <Chip
                    key={g}
                    label={g}
                    clickable
                    color={form.genre.includes(g) ? 'primary' : 'default'}
                    variant={form.genre.includes(g) ? 'filled' : 'outlined'}
                    size="small"
                    onClick={() => toggleGenre(g)}
                  />
                ))}
              </Box>
              {genreError && <FormHelperText error>{genreError}</FormHelperText>}
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={isLoading}>
            {isLoading ? 'Saving…' : book ? 'Save Changes' : 'Add Book'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export default BookForm;
