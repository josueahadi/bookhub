import { Box, Card, CardContent, Grid, Typography } from '@mui/material';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import NewReleasesIcon from '@mui/icons-material/NewReleases';
import type { InsightsData } from '@/types';
import InsightCard from './InsightCard';
import TopBooksList from './TopBooksList';
import RecentBooksTable from './RecentBooksTable';

interface InsightsPanelProps {
  insights: InsightsData;
}

const InsightsPanel = ({ insights }: InsightsPanelProps) => {
  return (
    <Box display="flex" flexDirection="column" gap={3}>
      {/* Summary cards */}
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <InsightCard
            title="Total Reads"
            value={insights.totalReads.toLocaleString()}
            icon={<AutoStoriesIcon />}
            color="primary.main"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <InsightCard
            title="Most Read"
            value={insights.top5MostRead[0]?.title ?? '—'}
            icon={<TrendingUpIcon />}
            color="success.main"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <InsightCard
            title="Least Read"
            value={insights.bottom5LeastRead[0]?.title ?? '—'}
            icon={<TrendingDownIcon />}
            color="warning.main"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <InsightCard
            title="Recently Added"
            value={insights.recentlyAdded.length}
            icon={<NewReleasesIcon />}
            color="info.main"
          />
        </Grid>
      </Grid>

      {/* Top and Bottom lists */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Top 5 Most Read
              </Typography>
              <TopBooksList books={insights.top5MostRead} label="reads" />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Bottom 5 Least Read
              </Typography>
              <TopBooksList books={insights.bottom5LeastRead} label="reads" />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recently added table */}
      <Card elevation={2}>
        <CardContent>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Recently Added Books
          </Typography>
          <RecentBooksTable books={insights.recentlyAdded} />
        </CardContent>
      </Card>
    </Box>
  );
};

export default InsightsPanel;
