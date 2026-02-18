import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Chip,
  Rating,
  Typography,
} from '@mui/material';
import type { Book } from '@/types';

interface BookCardProps {
  book: Book;
}

const BookCard = ({ book }: BookCardProps) => {
  const navigate = useNavigate();

  const initial = book.title?.charAt(0)?.toUpperCase() || '?';

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        '&:hover': { transform: 'translateY(-4px)' },
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
    >
      <CardActionArea onClick={() => navigate(`/books/${book._id}`)} sx={{ flex: 1 }}>
        {book.coverImage ? (
          <CardMedia
            component="img"
            height="220"
            image={book.coverImage}
            alt={book.title}
            sx={{ objectFit: 'fit-content', objectPosition: 'top' }}
          />
        ) : (
          <Box
            height={220}
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            bgcolor="grey.100"
            sx={{
              background: 'linear-gradient(135deg, #e8e4df 0%, #f0ebe6 100%)',
              color: 'primary.main',
            }}
          >
            <Typography variant="h2" fontWeight={700} sx={{ opacity: 0.9 }}>
              {initial}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
              {book.author}
            </Typography>
          </Box>
        )}
        <CardContent>
          <Typography variant="subtitle1" fontWeight={600} gutterBottom noWrap>
            {book.title}
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom noWrap>
            {book.author}
          </Typography>
          <Box display="flex" alignItems="center" gap={0.5} mb={1}>
            <Rating value={book.rating} precision={0.1} size="small" readOnly />
            <Typography variant="caption" color="text.secondary">
              ({book.rating.toFixed(1)})
            </Typography>
          </Box>
          <Box display="flex" flexWrap="wrap" gap={0.5}>
            {book.genre.slice(0, 2).map((g) => (
              <Chip key={g} label={g} size="small" variant="outlined" />
            ))}
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

export default BookCard;
