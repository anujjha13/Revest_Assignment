'use client';

import { Container, Typography, Box } from '@mui/material';
import DynamicForm from '@/components/DynamicForm';
import Navigation from '@/components/Navigation';

export default function Home() {
  return (
    <>
      <Navigation />
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="h3" component="h1" gutterBottom>
            User Signup Form
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Create and customize your form components dynamically
          </Typography>
        </Box>
        <DynamicForm />
      </Container>
    </>
  );
}

