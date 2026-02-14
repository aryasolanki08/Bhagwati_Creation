# Windows Setup Guide for Bhagwati Creation

## Prerequisites Installation

### Step 1: Install Node.js

1. **Download Node.js:**
   - Visit: https://nodejs.org/en/download/
   - Download: **Windows Installer (.msi)** - 64-bit (LTS version recommended)
   - Current LTS: Node.js 20.x

2. **Install Node.js:**
   - Run the downloaded .msi file
   - Click "Next" through the installer
   - ✅ Make sure "Add to PATH" is checked
   - Accept the license agreement
   - Click "Install"
   - Wait for installation to complete
   - Click "Finish"

3. **Verify Installation:**
   - Open a **NEW** Command Prompt or PowerShell
   - Run these commands:
   ```cmd
   node --version
   npm --version
   ```
   - You should see version numbers (e.g., v20.11.0 and 10.2.4)

### Step 2: Install PostgreSQL

1. **Download PostgreSQL:**
   - Visit: https://www.postgresql.org/download/windows/
   - Click "Download the installer"
   - Download: **PostgreSQL 15.x or 14.x** for Windows x86-64

2. **Install PostgreSQL:**
   - Run the downloaded .exe file
   - Click "Next"
   - Choose installation directory (default is fine)
   - Select components:
     - ✅ PostgreSQL Server
     - ✅ pgAdmin 4
     - ✅ Command Line Tools
   - Choose data directory (default is fine)
   - **Set a password** (REMEMBER THIS PASSWORD!)
     - Example: `postgres123` (use a strong password in production)
   - Port: 5432 (default)
   - Locale: Default locale
   - Click "Next" and "Install"
   - Wait for installation
   - Uncheck "Stack Builder" at the end
   - Click "Finish"

3. **Add PostgreSQL to PATH:**
   - Open System Properties:
     - Press `Win + X`
     - Click "System"
     - Click "Advanced system settings"
     - Click "Environment Variables"
   - Under "System variables", find "Path"
   - Click "Edit"
   - Click "New"
   - Add: `C:\Program Files\PostgreSQL\15\bin` (adjust version if different)
   - Click "OK" on all windows
   - **Close and reopen** any Command Prompt/PowerShell windows

4. **Verify PostgreSQL Installation:**
   - Open a **NEW** Command Prompt
   - Run:
   ```cmd
   psql --version
   ```
   - You should see: `psql (PostgreSQL) 15.x`

## Application Setup

### Step 3: Install Project Dependencies

Open Command Prompt or PowerShell in the project directory:

```cmd
# Install server dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

### Step 4: Configure Environment

1. The `.env` file already exists
2. Edit it with your PostgreSQL password:
   - Open `.env` in Notepad or any text editor
   - Find the line: `DB_PASSWORD=your_password`
   - Change it to your PostgreSQL password
   - Example: `DB_PASSWORD=postgres123`
   - Save the file

### Step 5: Create Database

Open Command Prompt and run:

```cmd
# Connect to PostgreSQL and create database
psql -U postgres -c "CREATE DATABASE bhagwati_creation;"
```

When prompted, enter your PostgreSQL password.

**Alternative using pgAdmin:**
1. Open pgAdmin 4
2. Enter your master password (if prompted)
3. Expand "Servers" > "PostgreSQL 15"
4. Right-click "Databases"
5. Select "Create" > "Database"
6. Database name: `bhagwati_creation`
7. Click "Save"

### Step 6: Run Database Migration

```cmd
node server/scripts/migrate.js
```

Expected output:
```
🔄 Running database migration...
✅ Migration completed successfully
```

### Step 7: Seed Sample Data (Optional)

```cmd
node server/scripts/seed.js
```

Expected output:
```
🌱 Seeding database...
✅ Database seeded successfully

📝 Default credentials:
Admin: admin@bhagwati.com / Admin@123
Staff: staff@bhagwati.com / Staff@123
```

### Step 8: Start the Application

```cmd
npm run dev
```

This will start:
- Backend server on http://localhost:5000
- Frontend dev server on http://localhost:5173

### Step 9: Access the Application

Open your browser and go to:
- **Frontend:** http://localhost:5173
- **API Docs:** http://localhost:5000/api-docs

**Login with:**
- Email: admin@bhagwati.com
- Password: Admin@123

## Troubleshooting

### "node is not recognized"
- Node.js is not installed or not in PATH
- Restart your terminal after installation
- Verify installation: `node --version`

### "psql is not recognized"
- PostgreSQL is not installed or not in PATH
- Add PostgreSQL bin folder to PATH (see Step 2.3)
- Restart your terminal

### "password authentication failed"
- Wrong password in `.env` file
- Update `DB_PASSWORD` in `.env` with your PostgreSQL password

### "database does not exist"
- Database not created
- Run: `psql -U postgres -c "CREATE DATABASE bhagwati_creation;"`

### "port 5000 already in use"
- Another application is using port 5000
- Change `PORT=3000` in `.env` file

### "ECONNREFUSED"
- PostgreSQL is not running
- Start PostgreSQL service:
  - Press `Win + R`
  - Type: `services.msc`
  - Find "postgresql-x64-15"
  - Right-click > Start

## Quick Commands Reference

```cmd
# Check installations
node --version
npm --version
psql --version

# Install dependencies
npm install
cd client && npm install && cd ..

# Database operations
psql -U postgres -c "CREATE DATABASE bhagwati_creation;"
node server/scripts/migrate.js
node server/scripts/seed.js

# Run application
npm run dev          # Development mode
npm run build        # Build for production
npm start            # Production mode

# Verify setup
node verify-setup.js
```

## Next Steps

After successful setup:

1. ✅ Explore the dashboard
2. ✅ Create your first company
3. ✅ Add spool sizes
4. ✅ Create deliveries
5. ✅ Generate reports

## Getting Help

- Check [Troubleshooting Guide](docs/troubleshooting.md)
- Read [Full Documentation](README.md)
- See [Quick Start Guide](QUICKSTART.md)

---

**Important Notes:**

1. Always use a **NEW** terminal window after installing Node.js or PostgreSQL
2. Remember your PostgreSQL password - you'll need it in the `.env` file
3. Make sure both Node.js and PostgreSQL services are running
4. The default PostgreSQL user is `postgres`

**System Requirements:**
- Windows 10 or later
- 4GB RAM minimum
- 10GB free disk space
- Internet connection for downloads
