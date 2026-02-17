# Enable AI Features - Quick Checklist

## ✅ What's Already Done

1. ✅ AI components uncommented in Dashboard and Layout
2. ✅ AI queries enabled in AIInsights component
3. ✅ Improved context building for better AI responses
4. ✅ Better prompt templates for accurate answers
5. ✅ Dependencies added to package.json

## 🔧 What You Need to Do

### Step 1: Create OCR Directory
```bash
mkdir uploads\ocr
```

### Step 2: Run Database Migration
```bash
psql -U postgres -d bhagwati_creation -f server/database/migration_ai_features.sql
```

Or using psql interactive:
```bash
psql -U postgres -d bhagwati_creation
\i server/database/migration_ai_features.sql
\q
```

### Step 3: Restart Backend Server

**Stop current server:**
```bash
# Press Ctrl+C in the terminal running the server
# OR
taskkill /F /IM node.exe
```

**Start server again:**
```bash
npm run server
```

You should see:
```
✅ Database connected successfully
🚀 Server running on port 5000
```

### Step 4: Test AI Features

1. **Open the app**: http://localhost:5173
2. **Login** to your account
3. **Go to Dashboard** - You should see AI Insights (if data exists)
4. **Click the AI chat button** (bottom-right floating button)
5. **Ask a question** like:
   - "What's the total pending revenue?"
   - "How many deliveries this month?"
   - "Which company has the most orders?"

## 🎯 Expected Behavior

### AI Chat Assistant
- Floating blue button in bottom-right corner
- Click to open chat window
- Ask questions about your business data
- Get instant answers based on your database

### AI Insights (Dashboard)
- Shows monthly business summary
- Displays anomalies if any (revenue/delivery changes >20%)
- Provides business recommendations

## ⚠️ Important Notes

### AI Will Work WITHOUT External AI Provider

The AI features will work even without Ollama/Groq/etc. because:
- The backend will return error messages gracefully
- The chat will show: "AI features are not configured yet"
- You can still use the app normally

### To Get Full AI Functionality

Install an AI provider (optional but recommended):

**Option 1: Ollama (Free, Local)**
```bash
# Download from https://ollama.ai
# After installation:
ollama pull llama3.2
ollama serve
```

**Option 2: Groq (Free, Cloud)**
1. Sign up at https://console.groq.com
2. Get API key
3. Add to .env:
```env
AI_PROVIDER=groq
AI_MODEL=llama-3.1-8b-instant
AI_API_KEY=your_groq_api_key_here
```

**Option 3: Use Without AI Provider**
- The app will work fine
- AI chat will show friendly error messages
- All other features work normally

## 🐛 Troubleshooting

### Issue: AI Chat Shows Error
**Solution**: This is normal if AI provider not configured. The app still works!

### Issue: No AI Insights on Dashboard
**Solution**: 
1. Make sure you have some delivery data
2. Check backend is running
3. Check browser console for errors

### Issue: Backend Won't Start
**Solution**:
```bash
# Check if port 5000 is in use
netstat -ano | findstr :5000

# Kill the process if needed
taskkill /F /PID <PID>

# Try starting again
npm run server
```

### Issue: Database Migration Fails
**Solution**:
1. Make sure PostgreSQL is running
2. Check database exists: `psql -U postgres -l`
3. Check credentials in .env file

## 📊 Current Status

- ✅ Frontend: AI components enabled
- ✅ Backend: AI routes and controllers ready
- ⏳ Database: Migration needs to be run
- ⏳ Server: Needs restart
- ⏳ OCR Directory: Needs to be created
- ⏳ AI Provider: Optional (app works without it)

## 🚀 Quick Start (Minimum Steps)

If you just want to see it working:

1. **Restart backend server**:
   ```bash
   taskkill /F /IM node.exe
   npm run server
   ```

2. **That's it!** The AI features will work (with graceful errors if no AI provider)

The database migration and OCR directory can be done later when you want full AI functionality.
