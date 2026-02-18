import { Box, Button, Container, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import MenuBookIcon from '@mui/icons-material/MenuBook';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="sm">
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        minHeight="60vh"
        textAlign="center"
        gap={2}
      >
        <MenuBookIcon sx={{ fontSize: 80, color: 'grey.300' }} />
        <Typography variant="h2" fontWeight={700} color="text.primary">
          404
        </Typography>
        <Typography variant="h5" color="text.secondary">
          Page not found
        </Typography>
        <Typography variant="body2" color="text.secondary">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </Typography>
        <Button variant="contained" onClick={() => navigate('/')} sx={{ mt: 1 }}>
          Back to Home
        </Button>
      </Box>
    </Container>
  );
};

export default NotFoundPage;
