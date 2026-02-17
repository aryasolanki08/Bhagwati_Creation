# How to Restart the Application

## The Problem

You're seeing "Registration failed" and "Login failed" because the backend server is not running or crashed.

## Quick Fix

### Option 1: Use the Restart Script (Easiest)

1. **Stop all Node processes**:
   - Press `Ctrl+C` in any terminal windows running the app
   - Or run: `taskkill /F /IM node.exe`

2. **Run the restart script**:
   ```bash
   restart-server.bat
   ```

3. **Start the client** (in a new terminal):
   ```bash
   cd client
   npm run dev
   ```

### Option 2: Manual Restart

1. **Stop all Node processes**:
   ```bash
   taskkill /F /IM node.exe
   ```

2. **Install new dependencies**:
   ```bash
   npm install
   ```

3. **Start backend server**:
   ```bash
   npm run server
   ```
   
   You should see:
   ```
   ✅ Database connected successfully
   🚀 Server running on port 5000
   📚 API Docs available at http://localhost:5000/api-docs
   ```

4. **Start frontend** (in a new terminal):
   ```bash
   cd client
   npm run dev
   ```

   You should see:
   ```
   VITE ready in XXX ms
   ➜  Local:   http://localhost:5173/
   ```

### Option 3: Use npm run dev (Runs Both)

1. **Stop all Node processes**:
   ```bash
   taskkill /F /IM node.exe
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run both frontend and backend**:
   ```bash
   npm run dev
   ```

## Verify It's Working

### Check Backend

Open browser and go to: http://localhost:5000/api/health

You should see:
```json
{
  "status": "ok",
  "timestamp": "2026-02-16T..."
}
```

### Check Frontend

Open browser and go to: http://localhost:5173

You should see the landing page (not a white screen).

### Check Database Connection

Look at the backend terminal. You should see:
```
✅ Database connected successfully
```

If you see:
```
❌ Database connection failed
```

Then check:
1. PostgreSQL is running
2. Database credentials in `.env` are correct
3. Database `bhagwati_creation` exists

## Common Issues

### Issue 1: Port Already in Use

**Error**: `EADDRINUSE: address already in use :::5000`

**Fix**:
```bash
# Kill process on port 5000
netstat -ano | findstr :5000
# Note the PID (last column)
taskkill /F /PID <PID>
```

### Issue 2: Database Connection Failed

**Error**: `❌ Database connection failed`

**Fix**:
1. Start PostgreSQL service
2. Check credentials in `.env`
3. Verify database exists:
   ```bash
   psql -U postgres -l
   ```

### Issue 3: Module Not Found

**Error**: `Cannot find module 'axios'` or similar

**Fix**:
```bash
npm install
```

### Issue 4: White Screen

**Causes**:
- Backend not running
- Frontend trying to call API that doesn't exist
- JavaScript error in browser console

**Fix**:
1. Check browser console (F12) for errors
2. Ensure backend is running
3. Check network tab for failed API calls

## After Restart Checklist

- [ ] Backend running on port 5000
- [ ] Frontend running on port 5173
- [ ] Can access http://localhost:5173
- [ ] Can access http://localhost:5000/api/health
- [ ] Database connection successful
- [ ] Can login/register

## Need to Enable AI Features?

After the app is working:

1. Uncomment AI components in:
   - `client/src/pages/Dashboard.jsx`
   - `client/src/components/Layout.jsx`

2. Install AI provider (see `AI_SETUP_GUIDE.md`)

3. Restart backend server

## Still Having Issues?

1. Check backend terminal for error messages
2. Check browser console (F12) for errors
3. Verify all dependencies installed: `npm install`
4. Try deleting `node_modules` and reinstalling:
   ```bash
   rmdir /s /q node_modules
   npm install
   ```
