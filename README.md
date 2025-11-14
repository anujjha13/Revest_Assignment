# Microservice-based Application Assignment

This project implements a complete microservices architecture with a Nest.js backend and a Next.js frontend featuring dynamic form components.

## Project Structure

├── backend/
│   ├── product-service/      # Product Management Microservice
│   ├── order-service/         # Order Management Microservice
│   └── api-gateway/          # API Gateway for routing requests
├── frontend/                  # Next.js Frontend Application
└── README.md


## Features

### Backend (Nest.js Microservices)

1. **Product Service** (Port 3001)
   - CRUD operations for products
   - Product schema with name, description, price, stock, category
   - SQLite database for data persistence

2. **Order Service** (Port 3002)
   - CRUD operations for orders
   - Order schema with customer info, items, total amount, status
   - Inter-service communication with Product Service
   - Stock validation and automatic stock updates

3. **API Gateway** (Port 3000)
   - Single entry point for all microservices
   - Routes requests to appropriate services
   - Enables CORS for frontend communication

### Frontend (Next.js + TypeScript)

1. **Dynamic Form Components**
   - Renders form fields based on JSON configuration
   - Supports TEXT, LIST (dropdown), and RADIO field types
   - Dynamic validation based on field requirements
   - Material UI for styling and responsiveness

2. **Form Features**
   - React Hook Form for form management
   - Yup for validation schema generation
   - Local storage for data persistence
   - Real-time validation feedback

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- TypeScript knowledge (helpful but not required)

## Installation & Setup

### Step 1: Install Dependencies

From the root directory, install all dependencies:

```bash

# Install backend dependencies
cd backend/product-service && npm install && cd ../..
cd backend/order-service && npm install && cd ../..
cd backend/api-gateway && npm install && cd ../..

# Install frontend dependencies
cd frontend && npm install && cd ..
```

Or use the convenience script (if available):
```bash
npm run install:all
```

### Step 2: Start Backend Services

You need to start all three backend services. Open three separate terminal windows:

**Terminal 1 - Product Service:**
```bash
cd backend/product-service
npm run start:dev
```
Service will run on: http://localhost:3001

**Terminal 2 - Order Service:**
```bash
cd backend/order-service
npm run start:dev
```
Service will run on: http://localhost:3002

**Terminal 3 - API Gateway:**
```bash
cd backend/api-gateway
npm run start:dev
```
Service will run on: http://localhost:3000

### Step 3: Start Frontend

Open a fourth terminal window:

```bash
cd frontend
npm run dev
```

**Note:** If port 3000 is already in use by the API Gateway, Next.js will automatically use port 3001. You can also explicitly set a port:
```bash
PORT=3003 npm run dev
```

Frontend will run on: http://localhost:3000 (or the next available port)

## API Endpoints

### Product Service (http://localhost:3001)

- `GET /products` - Get all products
- `GET /products/:id` - Get product by ID
- `POST /products` - Create a new product
- `PATCH /products/:id` - Update a product
- `DELETE /products/:id` - Delete a product

### Order Service (http://localhost:3002)

- `GET /orders` - Get all orders
- `GET /orders/with-products` - Get orders with product details
- `GET /orders/:id` - Get order by ID
- `POST /orders` - Create a new order
- `PATCH /orders/:id` - Update an order
- `DELETE /orders/:id` - Delete an order

### API Gateway (http://localhost:3000)

- `GET /api/products` - Proxy to Product Service
- `GET /api/products/:id` - Proxy to Product Service
- `POST /api/products` - Proxy to Product Service
- `DELETE /api/products/:id` - Proxy to Product Service
- `GET /api/orders` - Proxy to Order Service
- `GET /api/orders/with-products` - Proxy to Order Service
- `GET /api/orders/:id` - Proxy to Order Service
- `POST /api/orders` - Proxy to Order Service
- `DELETE /api/orders/:id` - Proxy to Order Service

### Frontend Signup & Ordering Flow

- Signup form renders dynamically and saves submissions to browser localStorage.
- Emails must be unique; duplicate registrations show an inline error asking the user to place an order instead.
- Orders can only be created with registered emails—otherwise the order form shows an inline prompt to register first.

## Technologies Used

### Backend
- **Nest.js** - Progressive Node.js framework
- **TypeORM** - ORM for database operations
- **SQLite** - Lightweight database
- **Axios** - HTTP client for inter-service communication
- **TypeScript** - Type-safe JavaScript

### Frontend
- **Next.js 14** - React framework
- **TypeScript** - Type-safe JavaScript
- **Material UI (MUI)** - Component library
- **React Hook Form** - Form state management
- **Yup** - Schema validation


## Author
Anuj Jha

