# Complete AI Setup and Testing Guide

## Current Status

Your AI features are fully implemented! Here's what you need to do to get everything working:

## ✅ What's Already Done

1. ✅ AI backend code implemented (llmProvider, aiController, promptTemplates)
2. ✅ AI frontend components created (AIAssistant, AIInsights, OCRUpload)
3. ✅ Multi-language support (English, Hindi, Gujarati transliteration)
4. ✅ Direct parser fallback (works without AI provider)
5. ✅ Action detection (can add deliveries via natural language)
6. ✅ OCR integration in DeliveryModal
7. ✅ AI routes registered in server
8. ✅ .env configured for Ollama
9. ✅ uploads/ocr directory created

## 🔧 What You Need to Do Now

### Step 1: Install and Start Ollama (10 minutes)

**Follow SETUP_OLLAMA_WINDOWS.md for detailed instructions**

Quick version:
```bash
# 1. Download Ollama from https://ollama.com/download/windows
# 2. Install it
# 3. Open Command Prompt and run:
ollama pull llama3.2

# 4. Start Ollama (keep window open):
ollama serve
```

Verify it's running:
```bash
ollama ps
```

### Step 2: Run Database Migration (2 minutes)

Open Command Prompt in your project folder:

```bash
psql -U postgres -d bhagwati_creation -f server/database/migration_ai_features.sql
```

Enter your PostgreSQL password when prompted (your password: 0000)

This creates tables for:
- ai_logs (tracks AI interactions)
- ai_config (AI settings)
- ocr_logs (OCR processing logs)
- ai_insights_cache (performance optimization)

### Step 3: Restart Backend Server

```bash
# Stop current server (Ctrl+C)
# Start again:
npm run server
```

### Step 4: Test AI Features

#### Test 1: AI Chat (English)

Open your app, click the AI chat button (bottom right), and try:

```
"How many deliveries this month?"
"What's the total revenue?"
"Which company has the most orders?"
"Show top selling spool sizes"
```

#### Test 2: Add Delivery via AI (English)

```
"add delivery 72x23 quantity 500"
"add delivery of 72 x 23 with quantity 400"
```

#### Test 3: AI Chat (Gujarati in English)

```
"ketla delivery thaya?"
"romy lace nu highest delivery ketlu che?"
"total revenue batav"
```

#### Test 4: Add Delivery via AI (Gujarati)

```
"72x23 nu delivery add karo 500 mate"
"bhai 72x23 size nu delivery add kar 500"
```

#### Test 5: OCR Feature

1. Go to Deliveries page
2. Click "Add Delivery"
3. Click "Show OCR Upload"
4. Upload a challan image (JPEG/PNG)
5. Wait 5-10 seconds
6. Form should auto-fill with extracted data
7. Review and submit

## 🎯 Expected Results

### AI Chat Should:
- ✅ Respond within 5-30 seconds (first query slower)
- ✅ Answer questions about deliveries, companies, revenue
- ✅ Show exact numbers from database
- ✅ Understand English, Hindi, Gujarati mix

### Add Delivery via AI Should:
- ✅ Parse size (72x23, 72 x 23, etc.)
- ✅ Parse quantity (500, 1050, etc.)
- ✅ Find matching spool size in database
- ✅ Calculate total amount automatically
- ✅ Generate challan number
- ✅ Insert delivery into database
- ✅ Show success message with details

### OCR Should:
- ✅ Upload image successfully
- ✅ Extract text from image
- ✅ Parse company name, size, quantity, date
- ✅ Auto-fill form fields
- ✅ Allow manual correction

## 🐛 Troubleshooting

### Issue 1: "AI service unavailable"

**Cause:** Ollama not running

**Fix:**
```bash
ollama serve
```
Keep this window open!

### Issue 2: "Connection refused" or "timeout"

**Cause:** Ollama not started or wrong port

**Fix:**
1. Check Ollama is running: `ollama ps`
2. Check port in .env: `AI_BASE_URL=http://localhost:11434`
3. Restart Ollama: Close and run `ollama serve`

### Issue 3: "Model not found"

**Cause:** Model not downloaded

**Fix:**
```bash
ollama pull llama3.2
```

### Issue 4: AI responds but doesn't add delivery

**Cause:** Size not found in database or company mismatch

**Fix:**
1. Check available sizes in Spool Sizes page
2. Use exact size format (e.g., "72x23" not "72*23")
3. Specify company name if multiple companies have same size

### Issue 5: OCR not working

**Cause:** uploads/ocr directory missing or Tesseract not installed

**Fix:**
```bash
# Create directory:
mkdir uploads\ocr

# For better OCR, install Tesseract:
# Download from: https://github.com/UB-Mannheim/tesseract/wiki
```

### Issue 6: Slow AI responses

**Cause:** Large model or first query

**Solutions:**
1. First query is always slow (30 seconds) - model loads into memory
2. Subsequent queries are fast (2-5 seconds)
3. Use smaller model:
   ```bash
   ollama pull phi3
   ```
   Update .env: `AI_MODEL=phi3`

### Issue 7: Database migration fails

**Cause:** Tables already exist or connection issue

**Fix:**
```bash
# Check if tables exist:
psql -U postgres -d bhagwati_creation -c "\dt ai_*"

# If tables exist, migration already ran - you're good!
```

## 📊 Verify Everything Works

### Checklist:

- [ ] Ollama installed and running (`ollama ps` shows models)
- [ ] Model downloaded (`ollama list` shows llama3.2)
- [ ] Database migration completed (no errors)
- [ ] Backend server restarted
- [ ] uploads/ocr directory exists
- [ ] AI chat responds to "hello"
- [ ] AI can answer "how many deliveries?"
- [ ] AI can add delivery: "add 72x23 quantity 500"
- [ ] AI understands Gujarati: "ketla delivery thaya?"
- [ ] OCR upload works (if you have challan image)

## 🚀 Quick Test Commands

### Test Ollama:
```bash
ollama ps
ollama list
curl http://localhost:11434/api/tags
```

### Test Database:
```bash
psql -U postgres -d bhagwati_creation -c "SELECT COUNT(*) FROM ai_logs;"
```

### Test Backend:
```bash
curl http://localhost:5000/api/health
curl http://localhost:5000/api/ai/config
```

## 📝 Example Queries to Try

### Questions (English):
```
"How many deliveries this month?"
"What's the total revenue?"
"Which company has the highest delivery?"
"Show me pending deliveries"
"What's the most popular spool size?"
"In completed which is highest paid delivery"
```

### Questions (Gujarati):
```
"ketla delivery thaya?"
"total revenue batav"
"romy lace nu highest delivery ketlu che?"
"pending delivery batav"
"sabse vadhare delivery koni che?"
```

### Actions (English):
```
"add delivery 72x23 quantity 500"
"add delivery of 72 x 23 with quantity 400"
"create delivery 29x45 romy lace 1000 units"
"add 72x23 size 500 pieces pending"
```

### Actions (Gujarati):
```
"72x23 nu delivery add karo 500 mate"
"bhai 72x23 size nu delivery add kar 500"
"romy lace mate 72x23 nu 500 delivery karo"
```

## 🎉 Success Indicators

When everything works, you should see:

1. **AI Chat:**
   - Responds within 5-30 seconds
   - Gives accurate answers with exact numbers
   - Shows company names, sizes, amounts
   - Understands mixed languages

2. **Add Delivery:**
   - Parses your command correctly
   - Finds matching size in database
   - Shows success message with details
   - New delivery appears in Deliveries page
   - Challan number generated automatically

3. **OCR:**
   - Image uploads successfully
   - Text extracted from image
   - Form fields auto-filled
   - Can edit and submit

## 📚 Documentation

- **SETUP_OLLAMA_WINDOWS.md** - Detailed Ollama setup
- **HOW_TO_USE_OCR.md** - OCR feature guide
- **AI_SETUP_GUIDE.md** - Complete AI features overview
- **AI_FEATURES_SUMMARY.md** - Quick reference
- **AI_FULL_CAPABILITIES.md** - Technical details

## 🆘 Still Having Issues?

### Check Logs:

**Backend logs:**
```bash
# Look for errors in server console
# Should see: "✅ Database connected successfully"
```

**Ollama logs:**
```bash
# In Ollama window, look for:
# "Listening on 127.0.0.1:11434"
```

### Common Mistakes:

1. ❌ Forgot to start Ollama → `ollama serve`
2. ❌ Forgot to download model → `ollama pull llama3.2`
3. ❌ Forgot to restart backend → `npm run server`
4. ❌ Forgot to run migration → Run SQL file
5. ❌ Wrong model name in .env → Check `ollama list`

### Test Step by Step:

```bash
# 1. Is Ollama running?
ollama ps

# 2. Is model downloaded?
ollama list

# 3. Can Ollama respond?
ollama run llama3.2 "hello"

# 4. Is backend running?
curl http://localhost:5000/api/health

# 5. Is AI endpoint working?
curl http://localhost:5000/api/ai/config

# 6. Are database tables created?
psql -U postgres -d bhagwati_creation -c "\dt ai_*"
```

## 🎯 Final Steps

1. **Start Ollama:** `ollama serve` (keep open)
2. **Run migration:** `psql -U postgres -d bhagwati_creation -f server/database/migration_ai_features.sql`
3. **Restart backend:** `npm run server`
4. **Test AI chat:** Ask "hello"
5. **Test add delivery:** "add 72x23 quantity 500"
6. **Check deliveries page:** New delivery should appear!

---

**Everything working? Great! Now you have a full-fledged AI-powered delivery management system! 🎉**

**Still stuck? Check if:**
- Ollama window is open and running
- Backend server is running (no errors)
- Database migration completed successfully
- .env has correct settings
