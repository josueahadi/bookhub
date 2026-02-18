import { Box, Button, Divider, Drawer, Paper, Typography } from '@mui/material';
import FilterListOffIcon from '@mui/icons-material/FilterListOff';
import SearchBar from '@/components/filters/SearchBar';
import GenreFilter from '@/components/filters/GenreFilter';
import SortSelector from '@/components/filters/SortSelector';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { resetFilters, setFilterPanelOpen } from '@/store/slices/filterSlice';

const FilterContent = () => {
  const dispatch = useAppDispatch();

  return (
    <Box display="flex" flexDirection="column" gap={3}>
      <SearchBar />
      <Divider />
      <GenreFilter />
      <Divider />
      <SortSelector />
      <Button
        startIcon={<FilterListOffIcon />}
        onClick={() => dispatch(resetFilters())}
        color="secondary"
        variant="outlined"
        size="small"
      >
        Reset Filters
      </Button>
    </Box>
  );
};

const FilterPanel = () => {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((s) => s.filter.selectedGenres);
  const isMobileOpen = useAppSelector((s) => s.ui.isFilterPanelOpen);

  void isOpen;

  return (
    <>
      {/* Desktop sidebar */}
      <Paper
        elevation={0}
        variant="outlined"
        sx={{ p: 2, display: { xs: 'none', md: 'block' }, borderRadius: 2 }}
      >
        <Typography variant="h6" gutterBottom>
          Filters
        </Typography>
        <FilterContent />
      </Paper>

      {/* Mobile drawer */}
      <Drawer
        anchor="left"
        open={isMobileOpen}
        onClose={() => dispatch(setFilterPanelOpen(false))}
        sx={{ display: { md: 'none' } }}
      >
        <Box sx={{ width: 280, p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Filters
          </Typography>
          <FilterContent />
        </Box>
      </Drawer>
    </>
  );
};

export default FilterPanel;
