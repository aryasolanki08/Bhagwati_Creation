#!/usr/bin/env node

/**
 * Setup Verification Script
 * Checks if all components are properly configured
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkCommand(command, name) {
  try {
    execSync(`${command} --version`, { stdio: 'ignore' });
    log(`✓ ${name} is installed`, 'green');
    return true;
  } catch (error) {
    log(`✗ ${name} is not installed`, 'red');
    return false;
  }
}

function checkFile(filePath, name) {
  if (fs.existsSync(filePath)) {
    log(`✓ ${name} exists`, 'green');
    return true;
  } else {
    log(`✗ ${name} is missing`, 'red');
    return false;
  }
}

function checkDirectory(dirPath, name) {
  if (fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory()) {
    log(`✓ ${name} directory exists`, 'green');
    return true;
  } else {
    log(`✗ ${name} directory is missing`, 'red');
    return false;
  }
}

function checkNodeModules(basePath, name) {
  const nodeModulesPath = path.join(basePath, 'node_modules');
  if (fs.existsSync(nodeModulesPath)) {
    const packageCount = fs.readdirSync(nodeModulesPath).length;
    log(`✓ ${name} dependencies installed (${packageCount} packages)`, 'green');
    return true;
  } else {
    log(`✗ ${name} dependencies not installed`, 'red');
    return false;
  }
}

function checkEnvFile() {
  if (!fs.existsSync('.env')) {
    log('✗ .env file is missing', 'red');
    return false;
  }

  const envContent = fs.readFileSync('.env', 'utf8');
  const requiredVars = [
    'DB_HOST',
    'DB_PORT',
    'DB_NAME',
    'DB_USER',
    'DB_PASSWORD',
    'JWT_SECRET',
    'JWT_REFRESH_SECRET'
  ];

  let allPresent = true;
  requiredVars.forEach(varName => {
    if (!envContent.includes(varName)) {
      log(`  ✗ Missing ${varName}`, 'red');
      allPresent = false;
    }
  });

  if (allPresent) {
    log('✓ .env file is properly configured', 'green');
  } else {
    log('✗ .env file is incomplete', 'red');
  }

  return allPresent;
}

async function checkDatabase() {
  try {
    const { Pool } = require('pg');
    require('dotenv').config();

    const pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'bhagwati_creation',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD
    });

    await pool.query('SELECT NOW()');
    log('✓ Database connection successful', 'green');

    // Check if tables exist
    const result = await pool.query(`
      SELECT COUNT(*) as count 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);

    const tableCount = parseInt(result.rows[0].count);
    if (tableCount > 0) {
      log(`✓ Database has ${tableCount} tables`, 'green');
    } else {
      log('✗ Database has no tables (run migrations)', 'yellow');
    }

    await pool.end();
    return true;
  } catch (error) {
    log(`✗ Database connection failed: ${error.message}`, 'red');
    return false;
  }
}

async function main() {
  log('\n========================================', 'blue');
  log('Bhagwati Creation - Setup Verification', 'blue');
  log('========================================\n', 'blue');

  let allChecks = true;

  // Check system requirements
  log('Checking System Requirements...', 'yellow');
  allChecks = checkCommand('node', 'Node.js') && allChecks;
  allChecks = checkCommand('npm', 'npm') && allChecks;
  allChecks = checkCommand('psql', 'PostgreSQL') && allChecks;
  console.log();

  // Check project files
  log('Checking Project Files...', 'yellow');
  allChecks = checkFile('package.json', 'package.json') && allChecks;
  allChecks = checkFile('server/index.js', 'Server entry point') && allChecks;
  allChecks = checkFile('client/package.json', 'Client package.json') && allChecks;
  allChecks = checkFile('client/index.html', 'Client index.html') && allChecks;
  console.log();

  // Check directories
  log('Checking Directories...', 'yellow');
  allChecks = checkDirectory('server', 'Server') && allChecks;
  allChecks = checkDirectory('client', 'Client') && allChecks;
  allChecks = checkDirectory('docs', 'Documentation') && allChecks;
  
  if (!checkDirectory('uploads', 'Uploads')) {
    log('  Creating uploads directory...', 'yellow');
    fs.mkdirSync('uploads', { recursive: true });
    log('  ✓ Uploads directory created', 'green');
  }
  console.log();

  // Check dependencies
  log('Checking Dependencies...', 'yellow');
  allChecks = checkNodeModules('.', 'Server') && allChecks;
  allChecks = checkNodeModules('client', 'Client') && allChecks;
  console.log();

  // Check environment configuration
  log('Checking Environment Configuration...', 'yellow');
  allChecks = checkEnvFile() && allChecks;
  console.log();

  // Check database
  log('Checking Database Connection...', 'yellow');
  const dbCheck = await checkDatabase();
  allChecks = dbCheck && allChecks;
  console.log();

  // Final summary
  log('========================================', 'blue');
  if (allChecks) {
    log('✓ All checks passed! System is ready.', 'green');
    log('\nYou can now start the application:', 'blue');
    log('  npm run dev    (development mode)', 'blue');
    log('  npm start      (production mode)', 'blue');
  } else {
    log('✗ Some checks failed. Please fix the issues above.', 'red');
    log('\nCommon fixes:', 'yellow');
    log('  - Run: npm install', 'yellow');
    log('  - Run: cd client && npm install', 'yellow');
    log('  - Copy .env.example to .env and configure', 'yellow');
    log('  - Run: node server/scripts/migrate.js', 'yellow');
  }
  log('========================================\n', 'blue');

  process.exit(allChecks ? 0 : 1);
}

main().catch(error => {
  log(`\nError: ${error.message}`, 'red');
  process.exit(1);
});
