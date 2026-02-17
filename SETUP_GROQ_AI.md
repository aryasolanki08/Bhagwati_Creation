# Setup Groq AI (Free & Fast) - 5 Minutes

## Why Groq?
- ✅ Completely FREE
- ✅ Very FAST (faster than Ollama)
- ✅ Works with ANY language/prompt
- ✅ No installation needed
- ✅ Understands Gujarati, Hindi, English, Hinglish

## Step 1: Get Free API Key (2 minutes)

1. Go to: https://console.groq.com
2. Click "Sign Up" (use Google/GitHub)
3. After login, click "API Keys" in left menu
4. Click "Create API Key"
5. Give it a name: "Bhagwati Creation"
6. Copy the API key (starts with "gsk_...")

## Step 2: Add to .env File (1 minute)

Open your `.env` file and update these lines:

```env
AI_PROVIDER=groq
AI_MODEL=llama-3.1-8b-instant
AI_API_KEY=gsk_your_api_key_here_paste_it
AI_ENABLED=true
```

Replace `gsk_your_api_key_here_paste_it` with your actual API key.

## Step 3: Restart Backend (1 minute)

```bash
# Stop server (Ctrl+C)
# Start again:
npm run server
```

## Step 4: Test It! (1 minute)

Open AI chat and try:

**English:**
```
"add delivery 72x23 romy lace 500 units"
```

**Hinglish:**
```
"72x23 ka delivery add karo romy lace ke liye 500 quantity"
```

**Gujarati (in English):**
```
"72x23 nu delivery add karo romy lace mate 500 quantity"
```

**Natural language:**
```
"bhai 72x23 size nu ek delivery add kar romy lace mate, 500 pieces che"
```

All will work! 🎉

## What You Get

With Groq AI, you can:
- ✅ Type in ANY format
- ✅ Use Gujarati words (written in English)
- ✅ Mix languages (Hinglish, Gujarati-English)
- ✅ Be casual: "bhai", "mate", "che", etc.
- ✅ Ask questions naturally
- ✅ Get accurate answers

## Free Tier Limits

- 14,400 requests per day
- That's ~600 requests per hour
- More than enough for your business!

## Example Conversations

**You:** "bhai aaje ketla delivery thaya?"
**AI:** "Today there were 5 deliveries totaling ₹12,500"

**You:** "romy lace nu highest delivery ketlu che?"
**AI:** "Romy Lace's highest delivery is ₹2,500 with 1000 units of 72 x 23"

**You:** "72x23 nu delivery add kar 500 quantity mate"
**AI:** "✅ Delivery added successfully! Challan: BC20260010..."

## Troubleshooting

### Issue: "API key not configured"
**Fix:** Make sure you added the API key to `.env` and restarted server

### Issue: "Invalid API key"
**Fix:** 
1. Check you copied the full key (starts with gsk_)
2. No extra spaces in .env file
3. Key is on same line as AI_API_KEY=

### Issue: Still not working
**Fix:**
1. Check `.env` file has these exact lines:
```env
AI_PROVIDER=groq
AI_MODEL=llama-3.1-8b-instant
AI_API_KEY=gsk_your_actual_key_here
AI_ENABLED=true
```
2. Restart backend server
3. Hard refresh browser (Ctrl+Shift+R)

## Alternative: Use OpenRouter (Also Free)

If Groq doesn't work, try OpenRouter:

1. Go to: https://openrouter.ai
2. Sign up and get API key
3. Update `.env`:
```env
AI_PROVIDER=openrouter
AI_MODEL=meta-llama/llama-3.2-3b-instruct:free
AI_API_KEY=your_openrouter_key
```

## Why Not Ollama?

Ollama is great but:
- ❌ Requires installation
- ❌ Uses your computer resources
- ❌ Slower than Groq
- ❌ Needs to be running always

Groq is:
- ✅ Cloud-based (always available)
- ✅ Super fast
- ✅ No installation
- ✅ Free forever

## After Setup

Once Groq is configured, you can:

1. **Add deliveries naturally:**
   - "72x23 nu delivery add karo 500 mate"
   - "add delivery for romy lace size 72x23 quantity 500"
   - "bhai ek delivery add kar 72x23, 500 pieces"

2. **Ask questions naturally:**
   - "aaje ketla delivery thaya?"
   - "highest delivery ketlu che?"
   - "romy lace nu total revenue ketlu che?"
   - "pending deliveries batav"

3. **Mix languages freely:**
   - "show me romy lace na deliveries"
   - "72x23 size ketla deliveries che?"
   - "add karo ek delivery 500 quantity ni"

Everything will work perfectly! 🚀

---

**Ready? Go get your Groq API key now: https://console.groq.com**
