# Quick Start Guide

Get Bhagwati Creation Spool Management System up and running in 5 minutes!

## Prerequisites

- Node.js 18+ ([Download](https://nodejs.org))
- PostgreSQL 14+ ([Download](https://www.postgresql.org/download/))
- Git

## Installation

### Option 1: Automated Setup (Recommended)

#### On Linux/Mac:
```bash
chmod +x setup.sh
./setup.sh
```

#### On Windows:
```bash
setup.bat
```

The script will:
- Install all dependencies
- Create database
- Run migrations
- Seed sample data
- Configure environment

### Option 2: Manual Setup

#### 1. Clone Repository
```bash
git clone <repository-url>
cd bhagwati-creation-spool-management
```

#### 2. Install Dependencies
```bash
# Server dependencies
npm install

# Client dependencies
cd client
npm install
cd ..
```

#### 3. Setup Database
```bash
# Create database
createdb bhagwati_creation

# Or using psql
psql -U postgres
CREATE DATABASE bhagwati_creation;
\q
```

#### 4. Configure Environment
```bash
cp .env.example .env
# Edit .env with your settings
```

Minimum required settings:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bhagwati_creation
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key_here
JWT_REFRESH_SECRET=your_refresh_secret_here
```

#### 5. Run Migrations
```bash
node server/scripts/migrate.js
```

#### 6. Seed Sample Data (Optional)
```bash
node server/scripts/seed.js
```

## Running the Application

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

Access at http://localhost:5000

## First Login

After seeding, use these credentials:

**Admin Account:**
- Email: admin@bhagwati.com
- Password: Admin@123

**Staff Account:**
- Email: staff@bhagwati.com
- Password: Staff@123

## Quick Tour

### 1. Dashboard
- View overall statistics
- See monthly revenue charts
- Check recent deliveries

### 2. Add a Company
1. Go to Companies page
2. Click "Add Company"
3. Fill in company details
4. Save

### 3. Add Spool Sizes
1. Open a company
2. Click "Add Size"
3. Enter size label and price
4. Save

### 4. Create Delivery
1. Go to Deliveries page
2. Click "Add Delivery"
3. Select company and size
4. Enter quantity and date
5. Upload challan (optional)
6. Save

### 5. Generate Reports
1. Go to Reports page
2. Select report type
3. Set date range
4. Click "Export CSV"

## Common Tasks

### Change Password
1. Go to Profile
2. Click "Change Password"
3. Enter new password
4. Save

### Toggle Theme
Click the sun/moon icon in the header

### Search Deliveries
Use the search box to find by challan number or company name

### Filter by Date
Use the date range filters on Deliveries page

### Toggle Delivery Status
Click the status badge on any delivery to toggle between Delivered/Pending

## Troubleshooting

### Port Already in Use
```bash
# Change port in .env
PORT=3000
```

### Database Connection Error
- Verify PostgreSQL is running
- Check credentials in .env
- Ensure database exists

### Cannot Login
- Verify you ran the seed script
- Check browser console for errors
- Clear browser cache

### File Upload Fails
- Check uploads directory exists
- Verify file size < 5MB
- Ensure file type is JPEG, PNG, or PDF

## Next Steps

- Read [Full Documentation](README.md)
- Check [API Documentation](docs/api-documentation.md)
- Review [Features](docs/features.md)
- See [Deployment Guide](docs/deployment-guide.md)

## Getting Help

- Check documentation in `/docs` folder
- Review error logs
- Open an issue on GitHub

## Tips

- Use keyboard shortcuts for faster navigation
- Enable dark mode for night work
- Export reports regularly for backup
- Review audit logs for security

Enjoy using Bhagwati Creation Spool Management System! 🚀
