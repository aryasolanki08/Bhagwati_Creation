# AI Features - Quick Start Guide

## 🚀 Get AI Working in 5 Minutes

### Step 1: Install Ollama (2 minutes)

1. Download: https://ollama.com/download/windows
2. Install and run
3. Open Command Prompt:
   ```bash
   ollama pull llama3.2
   ```
4. Start Ollama (keep window open):
   ```bash
   ollama serve
   ```

### Step 2: Setup Database (1 minute)

```bash
psql -U postgres -d bhagwati_creation -f server/database/migration_ai_features.sql
```

Password: `0000`

### Step 3: Restart Backend (1 minute)

```bash
# Stop server (Ctrl+C)
npm run server
```

### Step 4: Test AI (1 minute)

Open your app and try:

**English:**
```
"add delivery 72x23 quantity 500"
"how many deliveries this month?"
```

**Gujarati:**
```
"72x23 nu delivery add karo 500 mate"
"ketla delivery thaya?"
```

## ✅ Verify Setup

Run this script:
```bash
verify-ai-setup.bat
```

It checks:
- ✅ Ollama installed
- ✅ Ollama running
- ✅ Model downloaded
- ✅ uploads/ocr directory
- ✅ .env configured
- ✅ Backend running

## 🎯 What You Can Do

### 1. Ask Questions

**English:**
- "How many deliveries this month?"
- "What's the total revenue?"
- "Which company has the highest delivery?"
- "Show me pending deliveries"
- "In completed which is highest paid delivery"

**Gujarati (in English):**
- "ketla delivery thaya?" (how many deliveries?)
- "total revenue batav" (show total revenue)
- "romy lace nu highest delivery ketlu che?" (what's Romy Lace's highest delivery?)
- "pending delivery batav" (show pending deliveries)

### 2. Add Deliveries

**English:**
- "add delivery 72x23 quantity 500"
- "add delivery of 72 x 23 with quantity 400"
- "create delivery 29x45 romy lace 1000 units"

**Gujarati:**
- "72x23 nu delivery add karo 500 mate"
- "bhai 72x23 size nu delivery add kar 500"
- "romy lace mate 72x23 nu 500 delivery karo"

### 3. Upload Challan (OCR)

1. Go to Deliveries → Add Delivery
2. Click "Show OCR Upload"
3. Upload challan image
4. Form auto-fills
5. Review and submit

## 🐛 Quick Fixes

### "AI service unavailable"
```bash
ollama serve
```

### "Model not found"
```bash
ollama pull llama3.2
```

### "Connection refused"
```bash
# Check Ollama is running:
ollama ps

# If not, start it:
ollama serve
```

### Slow responses
- First query: 30 seconds (normal - model loading)
- Next queries: 2-5 seconds (fast)

## 📚 Full Documentation

- **RESTART_AND_TEST_AI.md** - Complete setup guide
- **SETUP_OLLAMA_WINDOWS.md** - Detailed Ollama setup
- **HOW_TO_USE_OCR.md** - OCR feature guide
- **AI_SETUP_GUIDE.md** - Full AI features overview

## 🎉 Success!

When working, you'll see:
- ✅ AI chat responds in 5-30 seconds
- ✅ Accurate answers with exact numbers
- ✅ Can add deliveries via natural language
- ✅ Understands English, Hindi, Gujarati mix
- ✅ New deliveries appear in Deliveries page

---

**Need help? Run:** `verify-ai-setup.bat`
