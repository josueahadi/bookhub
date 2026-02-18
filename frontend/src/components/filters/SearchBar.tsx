import { useEffect, useState } from 'react';
import { InputAdornment, TextField } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setSearchQuery } from '@/store/slices/filterSlice';
import useDebounce from '@/hooks/useDebounce';

const SearchBar = () => {
  const dispatch = useAppDispatch();
  const searchQuery = useAppSelector((s) => s.filter.searchQuery);
  const [input, setInput] = useState(searchQuery);
  const debounced = useDebounce(input, 300);

  useEffect(() => {
    dispatch(setSearchQuery(debounced));
  }, [debounced, dispatch]);

  return (
    <TextField
      fullWidth
      placeholder="Search by title, author, or description…"
      value={input}
      onChange={(e) => setInput(e.target.value)}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        },
      }}
      size="small"
    />
  );
};

export default SearchBar;
