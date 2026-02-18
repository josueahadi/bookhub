import { Box, Chip, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toggleGenre } from '@/store/slices/filterSlice';
import { GENRES } from '@/constants';

const GenreFilter = () => {
  const dispatch = useAppDispatch();
  const selectedGenres = useAppSelector((s) => s.filter.selectedGenres);

  return (
    <Box>
      <Typography variant="subtitle2" gutterBottom>
        Genres
      </Typography>
      <Box display="flex" flexWrap="wrap" gap={0.75}>
        {GENRES.map((genre) => (
          <Chip
            key={genre}
            label={genre}
            size="small"
            clickable
            color={selectedGenres.includes(genre) ? 'primary' : 'default'}
            onClick={() => dispatch(toggleGenre(genre))}
          />
        ))}
      </Box>
    </Box>
  );
};

export default GenreFilter;
