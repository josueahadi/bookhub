import { Box, Card, CardContent, Skeleton } from '@mui/material';

const BookCardSkeleton = () => (
  <Card sx={{ height: '100%' }}>
    <Skeleton variant="rectangular" height={220} animation="wave" />
    <CardContent>
      <Skeleton variant="text" width="90%" height={28} sx={{ mb: 1 }} />
      <Skeleton variant="text" width="60%" height={22} sx={{ mb: 1.5 }} />
      <Skeleton variant="rectangular" width={120} height={24} sx={{ mb: 1.5, borderRadius: 1 }} />
      <Box display="flex" gap={0.5} flexWrap="wrap">
        <Skeleton variant="rounded" width={56} height={24} />
        <Skeleton variant="rounded" width={64} height={24} />
      </Box>
    </CardContent>
  </Card>
);

export default BookCardSkeleton;
