# AI Features Setup Guide

## Overview

This guide explains how to set up and use the AI features integrated into the Bhagwati Creation spool management system.

## AI Features Included

1. **AI Chat Assistant** - Ask questions about your business data
2. **AI Insights Generator** - Automatic monthly business summaries
3. **Anomaly Detection** - Identifies unusual patterns in deliveries/revenue
4. **Business Suggestions** - AI-powered recommendations
5. **Natural Language Search** - Search using plain English
6. **Auto Entry Helper** - Convert text to structured delivery entries
7. **OCR Challan Parsing** - Extract data from challan images

## Supported AI Providers

### 1. Ollama (Recommended for Local/Free)

**Pros**: Completely free, runs locally, no API keys needed, private
**Cons**: Requires installation, uses system resources

**Setup**:
```bash
# Install Ollama
# Windows: Download from https://ollama.ai
# Mac: brew install ollama
# Linux: curl https://ollama.ai/install.sh | sh

# Pull a model
ollama pull llama3.2
# or
ollama pull mistral
# or
ollama pull phi3
```

**Configuration** (.env):
```env
AI_PROVIDER=ollama
AI_MODEL=llama3.2
AI_BASE_URL=http://localhost:11434
AI_ENABLED=true
AI_MAX_TOKENS=1000
```

### 2. Groq (Fast, Free Tier)

**Pros**: Very fast inference, free tier available
**Cons**: Requires API key, rate limits

**Setup**:
1. Sign up at https://console.groq.com
2. Get API key from dashboard
3. Add to .env

**Configuration** (.env):
```env
AI_PROVIDER=groq
AI_MODEL=llama-3.1-8b-instant
AI_API_KEY=your_groq_api_key_here
AI_ENABLED=true
AI_MAX_TOKENS=1000
```

### 3. HuggingFace (Free Tier)

**Pros**: Many models available, free tier
**Cons**: Can be slow, rate limits

**Setup**:
1. Sign up at https://huggingface.co
2. Get API token from settings
3. Add to .env

**Configuration** (.env):
```env
AI_PROVIDER=huggingface
AI_MODEL=mistralai/Mistral-7B-Instruct-v0.2
AI_API_KEY=your_hf_token_here
AI_ENABLED=true
AI_MAX_TOKENS=1000
```

### 4. OpenRouter (Free Models Available)

**Pros**: Access to multiple models, some free
**Cons**: Requires API key

**Setup**:
1. Sign up at https://openrouter.ai
2. Get API key
3. Add to .env

**Configuration** (.env):
```env
AI_PROVIDER=openrouter
AI_MODEL=meta-llama/llama-3.2-3b-instruct:free
AI_API_KEY=your_openrouter_key_here
AI_ENABLED=true
AI_MAX_TOKENS=1000
```

## Installation Steps

### 1. Install Dependencies

```bash
# Backend dependencies
cd server
npm install axios tesseract.js

# Frontend dependencies (already included)
cd ../client
npm install
```

### 2. Create Required Directories

```bash
# Create OCR upload directory
mkdir -p uploads/ocr
```

### 3. Run Database Migration

```bash
# Connect to PostgreSQL
psql -U postgres -d bhagwati_creation

# Run migration
\i server/database/migration_ai_features.sql
```

Or using command line:
```bash
psql -U postgres -d bhagwati_creation -f server/database/migration_ai_features.sql
```

### 4. Configure Environment Variables

Add to your `.env` file:

```env
# AI Configuration
AI_PROVIDER=ollama
AI_MODEL=llama3.2
AI_BASE_URL=http://localhost:11434
AI_API_KEY=
AI_ENABLED=true
AI_MAX_TOKENS=1000
AI_TEMPERATURE=0.7
```

### 5. Start Ollama (if using Ollama)

```bash
# Start Ollama service
ollama serve

# In another terminal, pull model
ollama pull llama3.2
```

### 6. Restart Backend Server

```bash
cd server
npm start
```

## Using AI Features

### 1. AI Chat Assistant

- Click the floating chat icon (bottom-right)
- Ask questions like:
  - "How many deliveries this month?"
  - "Which company has the most orders?"
  - "What's the total pending revenue?"
  - "Show top selling spool sizes"

### 2. AI Insights (Dashboard)

- Automatically displayed on dashboard
- Shows monthly summary, anomalies, and suggestions
- Refreshes every 5 minutes

### 3. Natural Language Search

- Go to Deliveries page
- Type natural language queries:
  - "pending deliveries last 7 days"
  - "Company A deliveries this month"
  - "completed orders in January"

### 4. Auto Entry Helper

- When adding a delivery, type natural language:
  - "Company A, 29x45, 120 spools today delivered"
  - "50 units of 30x40 to ABC Corp pending"
- AI will auto-fill the form fields

### 5. OCR Challan Parsing

- Upload challan image when creating delivery
- AI extracts: challan number, company, size, quantity, date, amount
- Review and edit extracted data before saving

## API Endpoints

All AI endpoints are under `/api/ai/`:

- `POST /api/ai/chat` - Chat with AI assistant
- `GET /api/ai/insights` - Get monthly insights
- `GET /api/ai/anomalies` - Detect anomalies
- `GET /api/ai/suggestions` - Get business suggestions
- `POST /api/ai/nl-to-filters` - Convert natural language to filters
- `POST /api/ai/auto-entry` - Auto-fill entry from text
- `POST /api/ai/ocr` - Extract data from challan image
- `GET /api/ai/test` - Test AI connection
- `GET /api/ai/config` - Get AI configuration (Admin)
- `PUT /api/ai/config` - Update AI configuration (Admin)

## Troubleshooting

### AI Not Responding

1. Check if AI provider is running:
   ```bash
   # For Ollama
   curl http://localhost:11434/api/generate -d '{"model":"llama3.2","prompt":"test"}'
   ```

2. Check backend logs for errors

3. Test connection:
   ```bash
   curl http://localhost:5000/api/ai/test -H "Authorization: Bearer YOUR_TOKEN"
   ```

### Slow Responses

- Use faster models (phi3, llama3.2-3b)
- Reduce AI_MAX_TOKENS
- Use Groq for fastest inference
- Enable caching (already implemented)

### OCR Not Working

1. Ensure Tesseract is installed:
   ```bash
   # Windows: Download from https://github.com/UB-Mannheim/tesseract/wiki
   # Mac: brew install tesseract
   # Linux: sudo apt-get install tesseract-ocr
   ```

2. Check uploads/ocr directory exists and is writable

### High Memory Usage (Ollama)

- Use smaller models (phi3, llama3.2-3b)
- Limit concurrent requests
- Increase system RAM or use cloud provider

## Security Considerations

1. **API Keys**: Never commit API keys to git
2. **Rate Limiting**: Already implemented (100 req/15min)
3. **Data Sanitization**: Sensitive fields automatically removed
4. **Token Limits**: Prevents excessive API usage
5. **Logging**: All AI interactions logged for audit

## Performance Optimization

1. **Caching**: Insights cached for 5-10 minutes
2. **Context Limiting**: Database context limited to 2000 chars
3. **Async Processing**: AI calls don't block UI
4. **Fallback Messages**: Graceful degradation if AI fails

## Cost Management

### Free Tier Limits

- **Ollama**: Unlimited (local)
- **Groq**: ~14,400 requests/day (free tier)
- **HuggingFace**: 1,000 requests/day (free tier)
- **OpenRouter**: Varies by model (some free models available)

### Monitoring Usage

- Check `ai_logs` table for usage statistics
- Admin dashboard shows AI interaction count
- Set up alerts for high usage

## Switching Providers

To switch AI providers, just update `.env`:

```env
# Switch from Ollama to Groq
AI_PROVIDER=groq
AI_MODEL=llama-3.1-8b-instant
AI_API_KEY=your_groq_key
```

Restart server - no code changes needed!

## Advanced Configuration

### Custom Prompts

Edit `server/ai/promptTemplates.js` to customize AI behavior

### Add New AI Features

1. Add prompt template in `promptTemplates.js`
2. Add controller method in `aiController.js`
3. Add route in `ai.routes.js`
4. Create frontend component

### Model Fine-tuning

For better results with your specific business:
1. Collect interaction logs from `ai_logs` table
2. Fine-tune model with your data
3. Deploy custom model to Ollama or HuggingFace

## Support

For issues or questions:
1. Check logs: `server/logs/` and browser console
2. Test AI connection: `/api/ai/test`
3. Review this guide
4. Check provider documentation

## Future Enhancements

Planned features:
- Voice input for AI assistant
- Multi-language support
- Predictive analytics
- Automated report generation
- Email summaries with AI insights
- WhatsApp integration for AI queries
