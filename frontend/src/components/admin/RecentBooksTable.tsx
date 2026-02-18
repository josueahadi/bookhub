import { Chip, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import type { Book } from '@/types';

interface RecentBooksTableProps {
  books: Book[];
}

const RecentBooksTable = ({ books }: RecentBooksTableProps) => {
  if (!books.length) {
    return (
      <Typography variant="body2" color="text.secondary">
        No recent books.
      </Typography>
    );
  }

  return (
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell>
            <strong>Title</strong>
          </TableCell>
          <TableCell>
            <strong>Author</strong>
          </TableCell>
          <TableCell>
            <strong>Genre</strong>
          </TableCell>
          <TableCell>
            <strong>Rating</strong>
          </TableCell>
          <TableCell>
            <strong>Added</strong>
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {books.map((book) => (
          <TableRow key={book._id} hover>
            <TableCell>
              <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 200 }}>
                {book.title}
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="body2" noWrap sx={{ maxWidth: 140 }}>
                {book.author}
              </Typography>
            </TableCell>
            <TableCell>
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
            <TableCell>{book.rating != null ? book.rating.toFixed(1) : '—'}</TableCell>
            <TableCell>{new Date(book.createdAt).toLocaleDateString()}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default RecentBooksTable;
