import { Box, Card, CardContent, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface InsightCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  color?: string;
}

const InsightCard = ({ title, value, icon, color = 'primary.main' }: InsightCardProps) => {
  return (
    <Card elevation={2} sx={{ height: '100%' }}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
          <Typography variant="subtitle2" color="text.secondary">
            {title}
          </Typography>
          <Box sx={{ color }}>{icon}</Box>
        </Box>
        <Typography variant="h4" fontWeight={700}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default InsightCard;
