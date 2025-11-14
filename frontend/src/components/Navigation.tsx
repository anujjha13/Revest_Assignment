'use client';

import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navigation() {
  const pathname = usePathname();

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Inventory Management System
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            color="inherit"
            component={Link}
            href="/"
            variant={pathname === '/' ? 'outlined' : 'text'}
          >
            Signup Form
          </Button>
          <Button
            color="inherit"
            component={Link}
            href="/products"
            variant={pathname === '/products' ? 'outlined' : 'text'}
          >
            Products
          </Button>
          <Button
            color="inherit"
            component={Link}
            href="/orders"
            variant={pathname === '/orders' ? 'outlined' : 'text'}
          >
            Orders
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

