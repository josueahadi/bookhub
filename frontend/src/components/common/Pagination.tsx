import { Box, Pagination as MuiPagination } from '@mui/material';
import { useAppDispatch } from '@/store/hooks';
import { setPage } from '@/store/slices/filterSlice';

interface PaginationProps {
  page: number;
  totalPages: number;
}

const Pagination = ({ page, totalPages }: PaginationProps) => {
  const dispatch = useAppDispatch();

  if (totalPages <= 1) return null;

  return (
    <Box display="flex" justifyContent="center" mt={4}>
      <MuiPagination
        count={totalPages}
        page={page}
        onChange={(_e, value) => dispatch(setPage(value))}
        color="primary"
        shape="rounded"
      />
    </Box>
  );
};

export default Pagination;
