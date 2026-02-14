# Troubleshooting Guide

## Common Issues and Solutions

### Installation Issues

#### Node.js Version Error
**Problem:** "Error: The engine 'node' is incompatible"

**Solution:**
```bash
# Check your Node.js version
node --version

# Install Node.js 18 or higher
# Visit https://nodejs.org
```

#### npm Install Fails
**Problem:** Dependencies fail to install

**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Database Issues

#### Cannot Connect to Database
**Problem:** "Error: connect ECONNREFUSED"

**Solution:**
1. Verify PostgreSQL is running:
```bash
# Linux/Mac
sudo systemctl status postgresql

# Windows
# Check Services app for PostgreSQL
```

2. Check credentials in .env file
3. Verify database exists:
```bash
psql -U postgres -l
```

#### Database Does Not Exist
**Problem:** "database 'bhagwati_creation' does not exist"

**Solution:**
```bash
createdb bhagwati_creation
# Or
psql -U postgres -c "CREATE DATABASE bhagwati_creation;"
```

#### Migration Fails
**Problem:** Migration script errors

**Solution:**
```bash
# Drop and recreate database
dropdb bhagwati_creation
createdb bhagwati_creation

# Run migration again
node server/scripts/migrate.js
```

### Authentication Issues

#### Cannot Login
**Problem:** "Invalid credentials" error

**Solution:**
1. Verify you ran the seed script:
```bash
node server/scripts/seed.js
```

2. Check if user exists in database:
```bash
psql -U postgres bhagwati_creation
SELECT email FROM users;
```

3. Reset password if needed

#### Token Expired
**Problem:** "Token expired" error

**Solution:**
- This is normal behavior
- Login again to get new token
- Refresh token should auto-refresh
- Check JWT_EXPIRE setting in .env

#### Unauthorized Access
**Problem:** "Insufficient permissions" error

**Solution:**
- Verify user role in database
- Admin-only features require admin role
- Staff users have limited access

### Server Issues

#### Port Already in Use
**Problem:** "Error: listen EADDRINUSE: address already in use :::5000"

**Solution:**
```bash
# Find process using port 5000
# Linux/Mac
lsof -i :5000
kill -9 <PID>

# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change port in .env
PORT=3000
```

#### Server Crashes on Start
**Problem:** Server exits immediately

**Solution:**
1. Check logs for errors
2. Verify all environment variables are set
3. Check database connection
4. Ensure all dependencies are installed

### Frontend Issues

#### White Screen
**Problem:** Frontend shows blank page

**Solution:**
1. Check browser console for errors
2. Verify backend is running
3. Check CORS settings
4. Clear browser cache
5. Rebuild frontend:
```bash
cd client
npm run build
```

#### API Calls Fail
**Problem:** Network errors or 404

**Solution:**
1. Verify backend is running on port 5000
2. Check proxy settings in vite.config.js
3. Verify API base URL in api.js
4. Check browser network tab for details

#### Styles Not Loading
**Problem:** Page looks unstyled

**Solution:**
```bash
cd client
rm -rf node_modules
npm install
npm run dev
```

### File Upload Issues

#### Upload Fails
**Problem:** "File upload failed" error

**Solution:**
1. Check file size (max 5MB)
2. Verify file type (JPEG, PNG, PDF only)
3. Ensure uploads directory exists:
```bash
mkdir uploads
chmod 755 uploads
```

4. Check MAX_FILE_SIZE in .env

#### Cannot View Uploaded Files
**Problem:** 404 on file URLs

**Solution:**
1. Verify uploads directory is accessible
2. Check static file serving in server/index.js
3. Verify file path in database

### Performance Issues

#### Slow Queries
**Problem:** Database queries are slow

**Solution:**
1. Check database indexes:
```sql
SELECT * FROM pg_indexes WHERE tablename = 'deliveries';
```

2. Analyze query performance:
```sql
EXPLAIN ANALYZE SELECT * FROM deliveries;
```

3. Add missing indexes if needed

#### High Memory Usage
**Problem:** Application uses too much memory

**Solution:**
1. Implement pagination
2. Limit query results
3. Use connection pooling
4. Enable PM2 cluster mode

### Docker Issues

#### Container Won't Start
**Problem:** Docker container exits

**Solution:**
```bash
# Check logs
docker-compose logs app

# Verify environment variables
docker-compose config

# Rebuild
docker-compose down
docker-compose build --no-cache
docker-compose up
```

#### Database Connection in Docker
**Problem:** Cannot connect to database from container

**Solution:**
1. Use service name as host: `DB_HOST=db`
2. Verify network configuration
3. Check depends_on in docker-compose.yml

### Production Issues

#### 502 Bad Gateway (Nginx)
**Problem:** Nginx shows 502 error

**Solution:**
1. Verify application is running
2. Check Nginx configuration
3. Verify proxy_pass URL
4. Check application logs

#### SSL Certificate Issues
**Problem:** HTTPS not working

**Solution:**
```bash
# Renew Let's Encrypt certificate
sudo certbot renew

# Test Nginx configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

### Data Issues

#### Missing Data
**Problem:** Data not showing up

**Solution:**
1. Check database:
```sql
SELECT COUNT(*) FROM companies;
SELECT COUNT(*) FROM deliveries;
```

2. Verify API responses in browser network tab
3. Check for JavaScript errors in console

#### Duplicate Entries
**Problem:** Duplicate records created

**Solution:**
1. Check unique constraints in database
2. Implement client-side duplicate detection
3. Add loading states to prevent double-clicks

### Development Issues

#### Hot Reload Not Working
**Problem:** Changes don't reflect automatically

**Solution:**
```bash
# Restart dev server
npm run dev

# Clear cache
rm -rf client/.vite
```

#### TypeScript Errors (if using TS)
**Problem:** Type errors in IDE

**Solution:**
```bash
# Regenerate types
npm run type-check

# Restart TypeScript server in IDE
```

## Getting More Help

### Check Logs

**Server Logs:**
```bash
# Development
npm run server

# Production with PM2
pm2 logs bhagwati-creation
```

**Database Logs:**
```bash
# Linux
sudo tail -f /var/log/postgresql/postgresql-14-main.log

# Check PostgreSQL data directory
```

### Debug Mode

Enable detailed logging:
```env
NODE_ENV=development
DEBUG=*
```

### Common Commands

```bash
# Check application status
pm2 status

# Restart application
pm2 restart bhagwati-creation

# View real-time logs
pm2 logs --lines 100

# Monitor resources
pm2 monit

# Check database
psql -U postgres bhagwati_creation

# Test API
curl http://localhost:5000/api/health
```

### Report Issues

If you can't resolve the issue:

1. Check existing issues on GitHub
2. Gather information:
   - Error messages
   - Steps to reproduce
   - Environment details
   - Logs
3. Create a new issue with details

### Emergency Recovery

If system is completely broken:

```bash
# Backup database
pg_dump bhagwati_creation > backup.sql

# Fresh install
rm -rf node_modules client/node_modules
npm install
cd client && npm install && cd ..

# Restore database
dropdb bhagwati_creation
createdb bhagwati_creation
psql bhagwati_creation < backup.sql

# Restart
npm run dev
```
