import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Container,
  Grid,
  Typography,
} from '@mui/material';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import BarChartIcon from '@mui/icons-material/BarChart';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchBooks, fetchInsights } from '@/store/slices/booksSlice';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const AdminDashboardPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { books, insights, loading } = useAppSelector((s) => s.books);

  useEffect(() => {
    dispatch(fetchBooks({ page: 1, limit: 100 }));
    dispatch(fetchInsights());
  }, [dispatch]);

  const stats = [
    {
      label: 'Total Books',
      value: books.length,
      icon: <MenuBookIcon sx={{ fontSize: 36 }} />,
      color: 'primary.main',
      path: '/admin/books',
    },
    {
      label: 'Total Reads',
      value: insights?.totalReads.toLocaleString() ?? '—',
      icon: <AutoStoriesIcon sx={{ fontSize: 36 }} />,
      color: 'success.main',
      path: '/admin/insights',
    },
    {
      label: 'Most Read',
      value: insights?.top5MostRead[0]?.title ?? '—',
      icon: <BarChartIcon sx={{ fontSize: 36 }} />,
      color: 'info.main',
      path: '/admin/insights',
    },
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={700} mb={1}>
        Admin Dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={4}>
        Overview of your Book Hub content.
      </Typography>

      <Grid container spacing={3} mb={4}>
        {stats.map((stat) => (
          <Grid key={stat.label} size={{ xs: 12, sm: 4 }}>
            <Card elevation={2} sx={{ height: '100%' }}>
              <CardActionArea
                onClick={() => navigate(stat.path)}
                sx={{ height: '100%', display: 'block' }}
              >
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box display="flex" alignItems="center" gap={2}>
                      <Box sx={{ color: stat.color }}>{stat.icon}</Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          {stat.label}
                        </Typography>
                        <Typography variant="h6" fontWeight={700} noWrap sx={{ maxWidth: 220 }}>
                          {stat.value}
                        </Typography>
                      </Box>
                    </Box>
                    <ChevronRightIcon color="action" />
                  </Box>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box display="flex" gap={2} flexWrap="wrap">
        <Button
          variant="contained"
          startIcon={<MenuBookIcon />}
          onClick={() => navigate('/admin/books')}
        >
          Manage Books
        </Button>
        <Button
          variant="outlined"
          startIcon={<BarChartIcon />}
          onClick={() => navigate('/admin/insights')}
        >
          View Insights
        </Button>
      </Box>
    </Container>
  );
};

export default AdminDashboardPage;
