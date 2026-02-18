import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Box, Snackbar, Alert } from '@mui/material';
import AdminRoute from '@/router/AdminRoute';
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { hideSnackbar } from '@/store/slices/uiSlice';

import HomePage from '@/pages/HomePage';
import BookDetailPage from '@/pages/BookDetailPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import NotFoundPage from '@/pages/NotFoundPage';
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import AdminBooksPage from '@/pages/admin/AdminBooksPage';
import AdminInsightsPage from '@/pages/admin/AdminInsightsPage';

const AppContent = () => {
  const dispatch = useAppDispatch();
  const { open, message, severity } = useAppSelector((s) => s.ui.snackbar);
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <Box display="flex" flexDirection="column" minHeight="100vh">
      <Navbar />
      <Box component="main" flex={1}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Admin only */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/books" element={<AdminBooksPage />} />
            <Route path="/admin/insights" element={<AdminInsightsPage />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Box>
      {!isAdminRoute && <Footer />}

      {/* Global snackbar */}
      <Snackbar
        open={open}
        autoHideDuration={4000}
        onClose={() => dispatch(hideSnackbar())}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={severity} onClose={() => dispatch(hideSnackbar())} variant="filled">
          {message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

const AppRouter = () => {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
};

export default AppRouter;
