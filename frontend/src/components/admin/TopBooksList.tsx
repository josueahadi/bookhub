import { useNavigate } from 'react-router-dom';
import {
  Avatar,
  Box,
  List,
  ListItem,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import type { Book } from '@/types';

interface TopBooksListProps {
  books: Book[];
  label?: string;
}

const TopBooksList = ({ books, label = 'reads' }: TopBooksListProps) => {
  const navigate = useNavigate();

  if (!books.length) {
    return (
      <Typography variant="body2" color="text.secondary">
        No data available.
      </Typography>
    );
  }

  return (
    <List disablePadding>
      {books.map((book, idx) => (
        <ListItem
          key={book._id}
          disableGutters
          divider={idx < books.length - 1}
          component={ListItemButton}
          onClick={() => navigate(`/books/${book._id}`)}
          sx={{ cursor: 'pointer' }}
        >
          <ListItemAvatar>
            {book.coverImage ? (
              <Avatar
                variant="rounded"
                src={book.coverImage}
                alt={book.title}
                sx={{ width: 44, height: 60, mr: 1 }}
              />
            ) : (
              <Avatar variant="rounded" sx={{ width: 44, height: 60, mr: 1, bgcolor: 'grey.200' }}>
                <MenuBookIcon color="disabled" />
              </Avatar>
            )}
          </ListItemAvatar>
          <ListItemText
            primary={
              <Typography variant="body2" fontWeight={600} noWrap>
                {book.title}
              </Typography>
            }
            secondary={
              <Box component="span" display="flex" flexDirection="column">
                <Typography variant="caption" color="text.secondary" noWrap>
                  {book.author}
                </Typography>
                <Typography variant="caption" color="primary.main" fontWeight={600}>
                  {book.readCount.toLocaleString()} {label}
                </Typography>
              </Box>
            }
          />
        </ListItem>
      ))}
    </List>
  );
};

export default TopBooksList;
