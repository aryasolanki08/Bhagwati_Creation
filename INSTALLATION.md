# Installation Guide

Complete installation instructions for Bhagwati Creation Spool Management System.

## Table of Contents
1. [System Requirements](#system-requirements)
2. [Quick Installation](#quick-installation)
3. [Detailed Installation](#detailed-installation)
4. [Verification](#verification)
5. [Troubleshooting](#troubleshooting)

## System Requirements

### Minimum Requirements
- **OS:** Windows 10+, macOS 10.15+, Ubuntu 20.04+
- **Node.js:** 18.0.0 or higher
- **PostgreSQL:** 14.0 or higher
- **RAM:** 4GB
- **Disk Space:** 10GB free

### Recommended Requirements
- **OS:** Latest stable version
- **Node.js:** 20.x LTS
- **PostgreSQL:** 15.x
- **RAM:** 8GB
- **Disk Space:** 20GB free
- **CPU:** 2+ cores

## Quick Installation

### Using Setup Scripts

#### Linux/macOS
```bash
# Make script executable
chmod +x setup.sh

# Run setup
./setup.sh
```

#### Windows
```cmd
# Run setup
setup.bat
```

The script will:
1. Check system requirements
2. Install dependencies
3. Create database
4. Run migrations
5. Seed sample data
6. Verify installation

### Manual Quick Start

```bash
# 1. Install dependencies
npm install
cd client && npm install && cd ..

# 2. Setup environment
cp .env.example .env
# Edit .env with your settings

# 3. Create database
createdb bhagwati_creation

# 4. Run migrations
node server/scripts/migrate.js

# 5. Seed data (optional)
node server/scripts/seed.js

# 6. Start application
npm run dev
```

## Detailed Installation

### Step 1: Install Prerequisites

#### Node.js

**Windows:**
1. Download from https://nodejs.org
2. Run installer
3. Verify: `node --version`

**macOS:**
```bash
# Using Homebrew
brew install node

# Or download from nodejs.org
```

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

#### PostgreSQL

**Windows:**
1. Download from https://www.postgresql.org/download/windows/
2. Run installer
3. Remember the password you set

**macOS:**
```bash
# Using Homebrew
brew install postgresql@14
brew services start postgresql@14
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

#### Git (Optional)
```bash
# Windows: Download from https://git-scm.com
# macOS: brew install git
# Linux: sudo apt install git
```

### Step 2: Get the Application

#### Option A: Clone from Git
```bash
git clone <repository-url>
cd bhagwati-creation-spool-management
```

#### Option B: Download ZIP
1. Download ZIP file
2. Extract to desired location
3. Open terminal in extracted folder

### Step 3: Install Dependencies

```bash
# Install server dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

**Expected output:**
```
added 500+ packages in 30s
```

### Step 4: Configure Environment

```bash
# Copy example environment file
cp .env.example .env

# Edit with your preferred editor
nano .env
# or
code .env
# or
notepad .env
```

**Required Configuration:**
```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bhagwati_creation
DB_USER=postgres
DB_PASSWORD=your_password_here

# JWT Secrets (generate random strings)
JWT_SECRET=your_very_long_random_secret_key_here
JWT_REFRESH_SECRET=another_very_long_random_secret_key_here
```

**Generate Secure Secrets:**
```bash
# Linux/macOS
openssl rand -base64 32

# Node.js (any platform)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 5: Setup Database

#### Create Database

**Using psql:**
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE bhagwati_creation;

# Exit
\q
```

**Using createdb:**
```bash
createdb -U postgres bhagwati_creation
```

**Windows (pgAdmin):**
1. Open pgAdmin
2. Right-click Databases
3. Create > Database
4. Name: bhagwati_creation
5. Save

#### Run Migrations

```bash
node server/scripts/migrate.js
```

**Expected output:**
```
🔄 Running database migration...
✅ Migration completed successfully
```

### Step 6: Seed Sample Data (Optional)

```bash
node server/scripts/seed.js
```

**Expected output:**
```
🌱 Seeding database...
✅ Database seeded successfully

📝 Default credentials:
Admin: admin@bhagwati.com / Admin@123
Staff: staff@bhagwati.com / Staff@123
```

### Step 7: Verify Installation

```bash
node verify-setup.js
```

This checks:
- System requirements
- Project files
- Dependencies
- Environment configuration
- Database connection

### Step 8: Start Application

#### Development Mode
```bash
npm run dev
```

**Access:**
- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- API Docs: http://localhost:5000/api-docs

#### Production Mode
```bash
# Build frontend
npm run build

# Start server
npm start
```

**Access:**
- Application: http://localhost:5000

## Verification

### 1. Check Services

```bash
# Check if server is running
curl http://localhost:5000/api/health

# Expected: {"status":"ok","timestamp":"..."}
```

### 2. Test Login

1. Open http://localhost:5173 (dev) or http://localhost:5000 (prod)
2. Click "Login"
3. Use credentials:
   - Email: admin@bhagwati.com
   - Password: Admin@123
4. Should redirect to dashboard

### 3. Test Features

- [ ] Create a company
- [ ] Add spool size
- [ ] Create delivery
- [ ] View dashboard
- [ ] Generate report
- [ ] Upload file

## Troubleshooting

### Port Already in Use

**Error:** `EADDRINUSE: address already in use :::5000`

**Solution:**
```bash
# Change port in .env
PORT=3000
```

### Database Connection Failed

**Error:** `connect ECONNREFUSED`

**Solutions:**
1. Check PostgreSQL is running:
```bash
# Linux/macOS
sudo systemctl status postgresql

# Windows: Check Services app
```

2. Verify credentials in .env
3. Check database exists:
```bash
psql -U postgres -l | grep bhagwati
```

### Dependencies Installation Failed

**Error:** `npm ERR! code ELIFECYCLE`

**Solutions:**
```bash
# Clear cache
npm cache clean --force

# Delete and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Migration Failed

**Error:** Database migration errors

**Solutions:**
```bash
# Drop and recreate database
dropdb bhagwati_creation
createdb bhagwati_creation

# Run migration again
node server/scripts/migrate.js
```

### Cannot Login

**Solutions:**
1. Verify seed data was created:
```bash
psql -U postgres bhagwati_creation
SELECT email FROM users;
```

2. Re-run seed script:
```bash
node server/scripts/seed.js
```

## Next Steps

After successful installation:

1. **Read Documentation**
   - [Quick Start Guide](QUICKSTART.md)
   - [Features Documentation](docs/features.md)
   - [API Documentation](docs/api-documentation.md)

2. **Explore Features**
   - Create your first company
   - Add spool sizes
   - Create deliveries
   - Generate reports

3. **Customize**
   - Change theme (dark/light)
   - Update profile
   - Configure settings

4. **Production Deployment**
   - Read [Deployment Guide](docs/deployment-guide.md)
   - Follow [Production Checklist](docs/production-checklist.md)

## Getting Help

- **Documentation:** Check `/docs` folder
- **Troubleshooting:** See [Troubleshooting Guide](docs/troubleshooting.md)
- **Issues:** Open GitHub issue
- **Email:** support@bhagwati.com

## Uninstallation

To completely remove the application:

```bash
# Stop application
pm2 stop bhagwati-creation  # if using PM2
# or Ctrl+C if running in terminal

# Drop database
dropdb bhagwati_creation

# Remove files
cd ..
rm -rf bhagwati-creation-spool-management

# Remove global packages (optional)
npm uninstall -g pm2
```

## Additional Resources

- [Project Structure](docs/project-structure.md)
- [Database Schema](docs/database-schema.md)
- [Contributing Guide](CONTRIBUTING.md)
- [License](LICENSE)

---

**Need Help?** Check the [Troubleshooting Guide](docs/troubleshooting.md) or open an issue.
