import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

type SnackbarSeverity = 'success' | 'error' | 'warning' | 'info';

interface UiState {
  isFilterPanelOpen: boolean;
  snackbar: {
    open: boolean;
    message: string;
    severity: SnackbarSeverity;
  };
}

const initialState: UiState = {
  isFilterPanelOpen: false,
  snackbar: {
    open: false,
    message: '',
    severity: 'info',
  },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleFilterPanel(state) {
      state.isFilterPanelOpen = !state.isFilterPanelOpen;
    },
    setFilterPanelOpen(state, action: PayloadAction<boolean>) {
      state.isFilterPanelOpen = action.payload;
    },
    showSnackbar(
      state,
      action: PayloadAction<{ message: string; severity?: SnackbarSeverity }>
    ) {
      state.snackbar.open = true;
      state.snackbar.message = action.payload.message;
      state.snackbar.severity = action.payload.severity ?? 'info';
    },
    hideSnackbar(state) {
      state.snackbar.open = false;
    },
  },
});

export const { toggleFilterPanel, setFilterPanelOpen, showSnackbar, hideSnackbar } =
  uiSlice.actions;

export default uiSlice.reducer;
