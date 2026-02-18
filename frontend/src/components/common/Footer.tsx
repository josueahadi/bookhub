import { Box, Container, Typography } from '@mui/material';
import MenuBookIcon from '@mui/icons-material/MenuBook';

const Footer = () => (
  <Box component="footer" sx={{ bgcolor: 'primary.main', color: 'white', py: 3, mt: 'auto' }}>
    <Container maxWidth="xl">
      <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
        <MenuBookIcon fontSize="small" />
        <Typography variant="body2">
          © {new Date().getFullYear()} Book Hub. All rights reserved.
        </Typography>
      </Box>
    </Container>
  </Box>
);

export default Footer;
