# Bhagwati Creation - Spool Delivery Management System

A production-grade web application for managing paper spool delivery challans and company-wise records.

## 🚀 Features

- **Role-Based Access Control**: Admin and Staff roles with different permissions
- **Company Management**: Manage client companies with full details
- **Spool Size & Pricing**: Configure spool sizes and prices per company
- **Delivery Tracking**: Create, edit, and track delivery challans
- **Analytics Dashboard**: Real-time insights and charts
- **Reports & Export**: Generate CSV, Excel, and PDF reports
- **Audit Trail**: Complete activity logging
- **Responsive Design**: Works on desktop and mobile devices

## 🛠 Tech Stack

- **Frontend**: React 18, Tailwind CSS, React Query, React Router
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT with refresh tokens
- **Charts**: Recharts
- **Forms**: React Hook Form with Zod validation
- **File Upload**: Multer

## 📋 Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Git

## 🔧 Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd bhagwati-creation-spool-management
```

### 2. Install server dependencies

```bash
npm install
```

### 3. Install client dependencies

```bash
cd client
npm install
cd ..
```

### 4. Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE bhagwati_creation;
```

### 5. Environment Configuration

Copy `.env.example` to `.env` and update with your configuration:

```bash
cp .env.example .env
```

Edit `.env` with your database credentials and other settings.

### 6. Run Database Migrations

```bash
npm run migrate
```

### 7. Seed Initial Data (Optional)

```bash
npm run seed
```

This creates:
- Admin user: admin@bhagwati.com / Admin@123
- Staff user: staff@bhagwati.com / Staff@123
- Sample companies and deliveries

## 🚀 Running the Application

### Development Mode

```bash
npm run dev
```

This starts:
- Backend server on http://localhost:5000
- Frontend dev server on http://localhost:5173

### Production Mode

```bash
# Build frontend
npm run build

# Start server
npm start
```

## 👥 Default Users

After seeding:

**Admin Account**
- Email: admin@bhagwati.com
- Password: Admin@123

**Staff Account**
- Email: staff@bhagwati.com
- Password: Staff@123

## 📁 Project Structure

```
├── server/
│   ├── config/         # Configuration files
│   ├── controllers/    # Route controllers
│   ├── middleware/     # Custom middleware
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── utils/          # Utility functions
│   ├── validators/     # Request validators
│   └── index.js        # Server entry point
├── client/
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── pages/      # Page components
│   │   ├── hooks/      # Custom hooks
│   │   ├── services/   # API services
│   │   ├── store/      # State management
│   │   ├── utils/      # Utility functions
│   │   └── App.jsx     # App entry point
│   └── public/         # Static files
└── uploads/            # File uploads directory

```

## 🔐 API Documentation

API documentation is available at:
- Swagger UI: http://localhost:5000/api-docs
- Postman Collection: `docs/postman_collection.json`

## 📊 Database Schema

See `docs/database-schema.md` for detailed schema documentation.

## 🧪 Testing

```bash
npm test
```

## 📦 Deployment

### Using Docker

```bash
docker-compose up -d
```

### Manual Deployment

1. Set `NODE_ENV=production` in `.env`
2. Build frontend: `npm run build`
3. Start server: `npm start`
4. Use a process manager like PM2:

```bash
npm install -g pm2
pm2 start server/index.js --name bhagwati-creation
```

## 🔒 Security Features

- Password hashing with bcrypt
- JWT authentication with refresh tokens
- SQL injection prevention
- XSS protection
- CORS configuration
- Rate limiting
- Input validation
- File upload restrictions

## 📝 License

MIT License - see LICENSE file for details

## 👨‍💻 Support

For support, email support@bhagwati.com
