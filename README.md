# ModernPOS - MERN Stack Point of Sale System

A modern, full-stack POS system built with MongoDB, Express, React, and Node.js.

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, TanStack Query, React Router
- **Backend**: Node.js, Express.js, MongoDB, Mongoose
- **Auth**: JWT-based authentication
- **Styling**: Custom CSS with modern teal/purple gradient theme

## Features

- 📦 Inventory management
- 💳 Sales processing with cart
- 🔄 Rental management
- ↩️ Returns processing
- 👥 Employee management with roles (Admin, Manager, Cashier)
- 🎟️ Coupon system

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### Development Setup

1. **Start MongoDB** (if running locally):
   ```bash
   mongod
   ```

2. **Start the backend**:
   ```bash
   cd server
   npm install
   npm run dev
   ```

3. **Start the frontend** (in a new terminal):
   ```bash
   cd client
   npm install
   npm run dev
   ```

4. **Access the app**: http://localhost:5173

### Default Login

- Email: `admin@example.com`
- Password: `AdminPass123!`

## Docker Setup

```bash
docker-compose up --build
```

This starts MongoDB, the API server, and the React frontend.

## Environment Variables

### Server (.env)

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/pos_db
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
```

### Client (.env)

```
VITE_API_URL=http://localhost:5000/api
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | User login |
| GET | /api/items | List all items |
| POST | /api/items | Create item |
| PUT | /api/items/:id | Update item |
| DELETE | /api/items/:id | Delete item |
| GET | /api/sales | List sales |
| POST | /api/sales | Create sale |
| GET | /api/rentals | List rentals |
| POST | /api/rentals | Create rental |
| POST | /api/rentals/:id/return | Return rental |
| GET | /api/returns | List returns |
| POST | /api/returns | Create return request |
| POST | /api/returns/:id/approve | Approve return |
| POST | /api/returns/:id/reject | Reject return |
| GET | /api/employees | List employees |
| POST | /api/employees | Create employee |
| DELETE | /api/employees/:id | Delete employee |

## Project Structure

```
modern-pos-web/
├── client/                 # React frontend
│   ├── src/
│   │   ├── api/           # API client
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── App.tsx        # Main app component
│   │   ├── main.tsx       # Entry point
│   │   ├── theme.css      # Global styles
│   │   └── types.ts       # TypeScript types
│   └── package.json
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── middleware/    # Auth middleware
│   │   ├── models/        # Mongoose models
│   │   ├── routes/        # API routes
│   │   ├── index.js       # Server entry
│   │   └── seed.js        # Database seeding
│   └── package.json
└── docker-compose.yml
```

## Author

Made by [Abdul Moiz](https://github.com/AbdulMoiz2493)
