import { useEffect } from 'react';
import { Container, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchInsights } from '@/store/slices/booksSlice';
import InsightsPanel from '@/components/admin/InsightsPanel';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import ErrorMessage from '@/components/common/ErrorMessage';

const AdminInsightsPage = () => {
  const dispatch = useAppDispatch();
  const { insights, loading, error } = useAppSelector((s) => s.books);

  useEffect(() => {
    dispatch(fetchInsights());
  }, [dispatch]);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={700} mb={3}>
        Insights
      </Typography>

      {loading && <LoadingSpinner />}
      {error && <ErrorMessage message={error} />}
      {!loading && !error && insights && <InsightsPanel insights={insights} />}
      {!loading && !error && !insights && (
        <Typography color="text.secondary">No insights data available.</Typography>
      )}
    </Container>
  );
};

export default AdminInsightsPage;
