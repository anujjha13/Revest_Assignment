'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  Grid,
  IconButton,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import Navigation from '@/components/Navigation';

const API_BASE_URL = 'http://localhost:3000/api';

interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
}

interface OrderItem {
  productId: number;
  productName: string;
  price: number;
  quantity: number;
  total: number;
}

interface Order {
  id: number;
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  createdAt: string;
  items: OrderItem[];
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    items: [{ productId: '', quantity: '1' }] as Array<{ productId: string; quantity: string }>,
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [registeredEmails, setRegisteredEmails] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<{ customerEmail?: string }>({});

  const loadRegisteredEmails = useCallback(() => {
    try {
      const submissions = JSON.parse(localStorage.getItem('formSubmissions') || '[]');
      const emails = submissions
        .map((submission: any) => {
          if (submission.__normalizedEmail) {
            return submission.__normalizedEmail as string;
          }
          const emailEntry = Object.entries(submission).find(([key]) =>
            key.toLowerCase().includes('email'),
          );
          return typeof emailEntry?.[1] === 'string'
            ? (emailEntry[1] as string).toLowerCase()
            : null;
        })
        .filter((email): email is string => Boolean(email));
      const uniqueEmails = Array.from(new Set(emails.map((email) => email.toLowerCase())));
      setRegisteredEmails(uniqueEmails);
      return uniqueEmails;
    } catch (err) {
      console.error('Failed to load registered emails', err);
      setRegisteredEmails([]);
      return [];
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    fetchProducts();
    loadRegisteredEmails();
  }, [loadRegisteredEmails]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'formSubmissions') {
        loadRegisteredEmails();
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [loadRegisteredEmails]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/orders/with-products`);
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      } else {
        setError('Failed to fetch orders');
      }
    } catch (err) {
      setError('Error connecting to API. Make sure backend services are running.');
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/products`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (err) {
      console.error('Failed to fetch products');
    }
  };

  const handleCreateOrder = async () => {
    setError(null);
    setSuccess(null);
    setFieldErrors({});

    if (!formData.customerName || !formData.customerEmail || formData.items.length === 0) {
      setError('Please fill in all required fields');
      return;
    }

    const orderItems = formData.items
      .filter((item) => item.productId && parseInt(item.quantity) > 0)
      .map((item) => ({
        productId: parseInt(item.productId),
        quantity: parseInt(item.quantity),
      }));

    if (orderItems.length === 0) {
      setError('Please add at least one product to the order');
      return;
    }

    const normalizedEmail = formData.customerEmail.trim().toLowerCase();
    const latestRegisteredEmails =
      registeredEmails.length > 0 ? registeredEmails : loadRegisteredEmails();

    if (!latestRegisteredEmails.includes(normalizedEmail)) {
      setFieldErrors({
        customerEmail: 'Please register with us first using the signup form.',
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerName: formData.customerName,
          customerEmail: formData.customerEmail,
          items: orderItems,
        }),
      });

      if (response.ok) {
        setSuccess('Order created successfully!');
        setFormData({
          customerName: '',
          customerEmail: '',
          items: [{ productId: '', quantity: '1' }],
        });
        setOpen(false);
        fetchOrders();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to create order');
      }
    } catch (err) {
      setError('Error connecting to API');
    } finally {
      setLoading(false);
    }
  };

  const addOrderItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { productId: '', quantity: '1' }],
    });
  };

  const removeOrderItem = (index: number) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const updateOrderItem = (index: number, field: 'productId' | 'quantity', value: string) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    setFormData({ ...formData, items: newItems });
  };

  const handleDeleteOrder = async (id: number) => {
    if (!confirm('Are you sure you want to delete this order?')) return;

    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
        method: 'DELETE',
      });

      if (response.ok || response.status === 204) {
        setSuccess('Order deleted successfully!');
        fetchOrders();
      } else {
        const errorText = await response.text();
        setError(errorText || 'Failed to delete order');
      }
    } catch (err) {
      setError('Error connecting to API. Make sure backend services are running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navigation />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h4" component="h1">
            Order Management
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpen(true)}
            disabled={products.length === 0}
          >
            Create Order
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
            {success}
          </Alert>
        )}

        {products.length === 0 && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            No products available. Please create products first before creating orders.
          </Alert>
        )}

        {loading && orders.length === 0 ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : orders.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              No orders found. Create your first order!
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {orders.map((order) => (
              <Grid item xs={12} md={6} key={order.id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="h6">
                        Order #{order.id}
                      </Typography>
                      <IconButton
                        color="error"
                        onClick={() => handleDeleteOrder(order.id)}
                        disabled={loading}
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Customer: {order.customerName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Email: {order.customerEmail}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Date: {new Date(order.createdAt).toLocaleString()}
                    </Typography>
                    <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Items:
                      </Typography>
                      {order.items.map((item, idx) => (
                        <Box
                          key={idx}
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            py: 0.5,
                          }}
                        >
                          <Typography variant="body2">
                            {item.productName} x{item.quantity}
                          </Typography>
                          <Typography variant="body2">${item.total.toFixed(2)}</Typography>
                        </Box>
                      ))}
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          mt: 1,
                          pt: 1,
                          borderTop: 1,
                          borderColor: 'divider',
                        }}
                      >
                        <Typography variant="subtitle1" fontWeight="bold">
                          Total:
                        </Typography>
                        <Typography variant="subtitle1" fontWeight="bold">
                          ${order.totalAmount.toFixed(2)}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>Create New Order</DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
              <TextField
                label="Customer Name"
                fullWidth
                required
                value={formData.customerName}
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
              />
              <TextField
                label="Customer Email"
                type="email"
                fullWidth
                required
                error={Boolean(fieldErrors.customerEmail)}
                helperText={fieldErrors.customerEmail}
                value={formData.customerEmail}
                onChange={(e) => {
                  if (fieldErrors.customerEmail) {
                    setFieldErrors((prev) => ({ ...prev, customerEmail: undefined }));
                  }
                  setFormData({ ...formData, customerEmail: e.target.value });
                }}
              />
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  Order Items:
                </Typography>
                {formData.items.map((item, index) => (
                  <Box
                    key={index}
                    sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}
                  >
                    <FormControl fullWidth>
                      <InputLabel>Product</InputLabel>
                      <Select
                        value={item.productId}
                        label="Product"
                        onChange={(e) =>
                          updateOrderItem(index, 'productId', e.target.value)
                        }
                      >
                        {products.map((product) => (
                          <MenuItem key={product.id} value={product.id.toString()}>
                            {product.name} - ${product.price.toFixed(2)} (Stock: {product.stock})
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <TextField
                      label="Quantity"
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateOrderItem(index, 'quantity', e.target.value)}
                      inputProps={{ min: '1' }}
                      sx={{ width: 120 }}
                    />
                    {formData.items.length > 1 && (
                      <Button
                        variant="outlined"
                        color="error"
                        onClick={() => removeOrderItem(index)}
                      >
                        Remove
                      </Button>
                    )}
                  </Box>
                ))}
                <Button variant="outlined" onClick={addOrderItem} sx={{ mt: 1 }}>
                  Add Product
                </Button>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              onClick={handleCreateOrder}
              variant="contained"
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Create Order'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
}

