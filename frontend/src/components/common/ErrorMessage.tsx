import { Alert, Box } from '@mui/material';

interface ErrorMessageProps {
  message: string;
}

const ErrorMessage = ({ message }: ErrorMessageProps) => (
  <Box my={2}>
    <Alert severity="error">{message}</Alert>
  </Box>
);

export default ErrorMessage;
