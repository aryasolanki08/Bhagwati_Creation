# Setup Ollama on Windows - Complete Guide

## Step 1: Install Ollama (5 minutes)

### Download and Install

1. Go to: https://ollama.com/download/windows
2. Download `OllamaSetup.exe`
3. Run the installer
4. Follow the installation wizard
5. Ollama will start automatically

### Verify Installation

Open Command Prompt (cmd) and run:
```bash
ollama --version
```

You should see: `ollama version 0.x.x`

## Step 2: Download AI Model (5-10 minutes)

Ollama needs to download a model first. Choose one:

### Option 1: Llama 3.2 (Recommended - 2GB)
```bash
ollama pull llama3.2
```

### Option 2: Mistral (Alternative - 4GB)
```bash
ollama pull mistral
```

### Option 3: Phi-3 (Smallest - 2GB)
```bash
ollama pull phi3
```

**Wait for download to complete** (shows progress bar)

## Step 3: Start Ollama Service

Ollama should start automatically, but if not:

### Method 1: Start from Start Menu
1. Press Windows key
2. Type "Ollama"
3. Click "Ollama" app

### Method 2: Start from Command
```bash
ollama serve
```

Keep this window open!

## Step 4: Test Ollama

Open a NEW Command Prompt and test:

```bash
ollama run llama3.2 "Hello, how are you?"
```

You should get a response from the AI.

## Step 5: Verify Ollama is Running

Check if Ollama API is accessible:

```bash
curl http://localhost:11434/api/tags
```

You should see a list of installed models.

## Step 6: Update Your .env File

Your `.env` already has correct settings:

```env
AI_PROVIDER=ollama
AI_MODEL=llama3.2
AI_BASE_URL=http://localhost:11434
AI_ENABLED=true
```

If you downloaded a different model, change `AI_MODEL` to match:
- `llama3.2` (if you pulled llama3.2)
- `mistral` (if you pulled mistral)
- `phi3` (if you pulled phi3)

## Step 7: Restart Backend Server

```bash
# Stop server (Ctrl+C)
# Start again:
npm run server
```

## Step 8: Test AI Features

Open your app and try:

**English:**
```
"add delivery 72x23 romy lace 500 units"
"what's the highest delivery?"
```

**Gujarati (in English):**
```
"72x23 nu delivery add karo 500 mate"
"romy lace nu highest delivery ketlu che?"
```

## Troubleshooting

### Issue 1: "Ollama not found"

**Solution:**
1. Restart your computer
2. Ollama should start automatically
3. Or manually start from Start Menu

### Issue 2: "Connection refused" or "timeout"

**Cause:** Ollama service not running

**Solution:**
```bash
# Open Command Prompt
ollama serve
```

Keep this window open while using the app.

### Issue 3: "Model not found"

**Cause:** Model not downloaded

**Solution:**
```bash
ollama pull llama3.2
```

Wait for download to complete.

### Issue 4: Slow responses

**Cause:** Model is large or computer is slow

**Solutions:**
1. Use smaller model:
   ```bash
   ollama pull phi3
   ```
   Then update `.env`:
   ```env
   AI_MODEL=phi3
   ```

2. Reduce max tokens in `.env`:
   ```env
   AI_MAX_TOKENS=500
   ```

3. Close other applications

### Issue 5: "Out of memory"

**Cause:** Not enough RAM

**Solutions:**
1. Use smallest model (phi3):
   ```bash
   ollama pull phi3
   ```

2. Close other applications

3. Restart computer

## Check Ollama Status

### See running models:
```bash
ollama list
```

### See Ollama processes:
```bash
ollama ps
```

### Stop a model:
```bash
ollama stop llama3.2
```

## Ollama Commands Reference

```bash
# List downloaded models
ollama list

# Download a model
ollama pull llama3.2

# Run a model interactively
ollama run llama3.2

# Start Ollama service
ollama serve

# Remove a model
ollama rm llama3.2

# Show model info
ollama show llama3.2
```

## Recommended Models for Your Use Case

### Best Overall: Llama 3.2 (2GB)
- Good balance of speed and quality
- Understands multiple languages
- Works well with Gujarati/Hindi

```bash
ollama pull llama3.2
```

### Fastest: Phi-3 (2GB)
- Smallest and fastest
- Good for quick responses
- May be less accurate with mixed languages

```bash
ollama pull phi3
```

### Most Accurate: Mistral (4GB)
- Best quality responses
- Better language understanding
- Slower, needs more RAM

```bash
ollama pull mistral
```

## Performance Tips

1. **Keep Ollama running**: Don't close the Ollama window
2. **First query is slow**: Model loads into memory (30 seconds)
3. **Subsequent queries are fast**: Model stays in memory
4. **Restart if slow**: Close and reopen Ollama

## Auto-start Ollama on Windows

To make Ollama start automatically:

1. Press `Win + R`
2. Type: `shell:startup`
3. Press Enter
4. Create shortcut to: `C:\Users\YourName\AppData\Local\Programs\Ollama\ollama.exe`
5. Restart computer

## Verify Everything Works

### 1. Check Ollama is running:
```bash
ollama ps
```

Should show running models.

### 2. Test API:
```bash
curl http://localhost:11434/api/tags
```

Should return JSON with models.

### 3. Test in app:
- Open AI chat
- Type: "hello"
- Should get response (may take 30 seconds first time)

## Common Errors and Fixes

### Error: "Failed to connect to localhost:11434"
**Fix:** Start Ollama service
```bash
ollama serve
```

### Error: "Model not found: llama3.2"
**Fix:** Download the model
```bash
ollama pull llama3.2
```

### Error: "Out of memory"
**Fix:** Use smaller model
```bash
ollama pull phi3
```
Update `.env`: `AI_MODEL=phi3`

### Error: "Timeout"
**Fix:** Increase timeout or use smaller model
In `.env`:
```env
AI_MAX_TOKENS=500
```

## Success Checklist

- [ ] Ollama installed
- [ ] Model downloaded (llama3.2 or phi3)
- [ ] Ollama service running
- [ ] Can run: `ollama list` (shows models)
- [ ] Can run: `curl http://localhost:11434/api/tags`
- [ ] Backend server restarted
- [ ] AI chat responds to "hello"
- [ ] Can add deliveries via AI
- [ ] Can ask questions in Gujarati

## Next Steps After Setup

1. **Test with English:**
   ```
   "add delivery 72x23 quantity 500"
   "what's the total revenue?"
   ```

2. **Test with Gujarati:**
   ```
   "72x23 nu delivery add karo"
   "ketla delivery thaya?"
   ```

3. **Test actions:**
   ```
   "add 72x23 romy lace 500 units pending"
   ```

4. **Check deliveries page** - new delivery should appear!

---

**Need help? Check if Ollama is running:**
```bash
ollama ps
```

**If nothing shows, start it:**
```bash
ollama serve
```

**Then restart your backend server!**
