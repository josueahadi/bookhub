import { useNavigate } from 'react-router-dom';
import { Chip, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import type { Book } from '@/types';

interface RecentBooksTableProps {
  books: Book[];
}

const RecentBooksTable = ({ books }: RecentBooksTableProps) => {
  const navigate = useNavigate();

  if (!books.length) {
    return (
      <Typography variant="body2" color="text.secondary">
        No recent books.
      </Typography>
    );
  }

  return (
    <Table size="medium">
      <TableHead>
        <TableRow>
          <TableCell sx={{ py: 1.5, fontWeight: 700 }}>Title</TableCell>
          <TableCell sx={{ py: 1.5, fontWeight: 700 }}>Author</TableCell>
          <TableCell sx={{ py: 1.5, fontWeight: 700 }}>Genre</TableCell>
          <TableCell sx={{ py: 1.5, fontWeight: 700 }}>Rating</TableCell>
          <TableCell sx={{ py: 1.5, fontWeight: 700 }}>Added</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {books.map((book) => (
          <TableRow
            key={book._id}
            hover
            onClick={() => navigate(`/books/${book._id}`)}
            sx={{
              cursor: 'pointer',
              '&:hover': { bgcolor: 'action.hover' },
            }}
          >
            <TableCell sx={{ py: 1.5 }}>
              <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 200 }}>
                {book.title}
              </Typography>
            </TableCell>
            <TableCell sx={{ py: 1.5 }}>
              <Typography variant="body2" noWrap sx={{ maxWidth: 140 }}>
                {book.author}
              </Typography>
            </TableCell>
            <TableCell sx={{ py: 1.5 }}>
              {book.genre?.length ? (
                <>
                  <Chip label={book.genre[0]} size="small" variant="outlined" color="primary" />
                  {book.genre.length > 1 && (
                    <Typography component="span" variant="caption" color="text.secondary" ml={0.5}>
                      +{book.genre.length - 1}
                    </Typography>
                  )}
                </>
              ) : (
                <Typography variant="caption" color="text.secondary">
                  —
                </Typography>
              )}
            </TableCell>
            <TableCell sx={{ py: 1.5 }}>
              {book.rating != null ? book.rating.toFixed(1) : '—'}
            </TableCell>
            <TableCell sx={{ py: 1.5 }}>{new Date(book.createdAt).toLocaleDateString()}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default RecentBooksTable;
