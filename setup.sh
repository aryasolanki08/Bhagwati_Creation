#!/bin/bash

echo "🚀 Bhagwati Creation - Spool Management System Setup"
echo "=================================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install PostgreSQL 14+ first."
    exit 1
fi

echo "✅ PostgreSQL is installed"
echo ""

# Install server dependencies
echo "📦 Installing server dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install server dependencies"
    exit 1
fi

echo "✅ Server dependencies installed"
echo ""

# Install client dependencies
echo "📦 Installing client dependencies..."
cd client
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install client dependencies"
    exit 1
fi

cd ..
echo "✅ Client dependencies installed"
echo ""

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "✅ .env file created. Please update it with your configuration."
    echo ""
    echo "⚠️  IMPORTANT: Edit .env file with your database credentials before continuing!"
    echo ""
    read -p "Press Enter after updating .env file..."
fi

# Create uploads directory
if [ ! -d "uploads" ]; then
    echo "📁 Creating uploads directory..."
    mkdir uploads
    echo "✅ Uploads directory created"
fi

echo ""
echo "🗄️  Database Setup"
echo "=================="
echo ""

# Ask for database credentials
read -p "Enter PostgreSQL username (default: postgres): " DB_USER
DB_USER=${DB_USER:-postgres}

read -p "Enter database name (default: bhagwati_creation): " DB_NAME
DB_NAME=${DB_NAME:-bhagwati_creation}

echo ""
echo "Creating database..."

# Create database
PGPASSWORD=$DB_PASSWORD psql -U $DB_USER -c "CREATE DATABASE $DB_NAME;" 2>/dev/null

if [ $? -eq 0 ]; then
    echo "✅ Database created successfully"
else
    echo "⚠️  Database might already exist or creation failed"
fi

echo ""
echo "Running migrations..."
node server/scripts/migrate.js

if [ $? -ne 0 ]; then
    echo "❌ Migration failed"
    exit 1
fi

echo "✅ Migrations completed"
echo ""

# Ask if user wants to seed data
read -p "Do you want to seed sample data? (y/n): " SEED_DATA

if [ "$SEED_DATA" = "y" ] || [ "$SEED_DATA" = "Y" ]; then
    echo "🌱 Seeding database..."
    node server/scripts/seed.js
    
    if [ $? -eq 0 ]; then
        echo "✅ Database seeded successfully"
        echo ""
        echo "📝 Default credentials:"
        echo "   Admin: admin@bhagwati.com / Admin@123"
        echo "   Staff: staff@bhagwati.com / Staff@123"
    else
        echo "❌ Seeding failed"
    fi
fi

echo ""
echo "✅ Setup completed successfully!"
echo ""
echo "🎉 You can now start the application:"
echo ""
echo "   Development mode:"
echo "   npm run dev"
echo ""
echo "   Production mode:"
echo "   npm run build"
echo "   npm start"
echo ""
echo "📚 Access points:"
echo "   Frontend: http://localhost:5173 (dev) or http://localhost:5000 (prod)"
echo "   Backend API: http://localhost:5000/api"
echo "   API Docs: http://localhost:5000/api-docs"
echo ""
echo "📖 For more information, see README.md"
echo ""
