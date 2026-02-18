import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setSortBy, setSortOrder } from '@/store/slices/filterSlice';
import type { SelectChangeEvent } from '@mui/material';

const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Date Added' },
  { value: 'publishedDate', label: 'Published Date' },
  { value: 'rating', label: 'Rating' },
  { value: 'readCount', label: 'Most Read' },
  { value: 'title', label: 'Title' },
] as const;

type SortByValue = (typeof SORT_OPTIONS)[number]['value'];

const SortSelector = () => {
  const dispatch = useAppDispatch();
  const { sortBy, sortOrder } = useAppSelector((s) => s.filter);

  return (
    <Box display="flex" gap={1} alignItems="flex-end" flexWrap="wrap">
      <Box flex={1} minWidth={140}>
        <Typography variant="subtitle2" gutterBottom>
          Sort By
        </Typography>
        <FormControl fullWidth size="small">
          <InputLabel>Sort by</InputLabel>
          <Select
            value={sortBy}
            label="Sort by"
            onChange={(e: SelectChangeEvent) => dispatch(setSortBy(e.target.value as SortByValue))}
          >
            {SORT_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>
      <ToggleButtonGroup
        value={sortOrder}
        exclusive
        size="small"
        onChange={(_e, val) => val && dispatch(setSortOrder(val))}
      >
        <ToggleButton value="asc" aria-label="ascending">
          <ArrowUpwardIcon fontSize="small" />
        </ToggleButton>
        <ToggleButton value="desc" aria-label="descending">
          <ArrowDownwardIcon fontSize="small" />
        </ToggleButton>
      </ToggleButtonGroup>
    </Box>
  );
};

export default SortSelector;
