# AI Features Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     USER INTERFACE                          │
│  (React Frontend - client/src/)                             │
└─────────────────────────────────────────────────────────────┘
                            │
                            ├─── AIAssistant.jsx (Chat Widget)
                            ├─── AIInsights.jsx (Dashboard Insights)
                            ├─── OCRUpload.jsx (Image Upload)
                            └─── DeliveryModal.jsx (OCR Integration)
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                     API LAYER                               │
│  (Express Routes - server/routes/ai.routes.js)              │
└─────────────────────────────────────────────────────────────┘
                            │
                            ├─── POST /api/ai/chat
                            ├─── POST /api/ai/ocr
                            ├─── GET  /api/ai/insights
                            ├─── GET  /api/ai/anomalies
                            ├─── GET  /api/ai/suggestions
                            ├─── POST /api/ai/nl-to-filters
                            ├─── POST /api/ai/auto-entry
                            └─── GET  /api/ai/test
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                  AI CONTROLLER                              │
│  (server/ai/aiController.js)                                │
└─────────────────────────────────────────────────────────────┘
                            │
                            ├─── detectAndPerformAction()
                            ├─── buildContextForQuery()
                            ├─── handleAddDelivery()
                            └─── logAIInteraction()
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                  AI SERVICES                                │
└─────────────────────────────────────────────────────────────┘
         │                  │                    │
         ▼                  ▼                    ▼
┌──────────────┐  ┌──────────────┐    ┌──────────────┐
│ LLM Provider │  │ OCR Service  │    │   Insight    │
│              │  │              │    │  Generator   │
│ llmProvider  │  │ ocrService   │    │              │
│    .js       │  │    .js       │    │ insightGen   │
│              │  │              │    │    .js       │
└──────────────┘  └──────────────┘    └──────────────┘
         │                  │
         ▼                  ▼
┌──────────────┐  ┌──────────────┐
│   Ollama     │  │ Tesseract.js │
│  (Local AI)  │  │    (OCR)     │
│              │  │              │
│ llama3.2     │  │  Text        │
│   Model      │  │ Extraction   │
└──────────────┘  └──────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│                  PROMPT TEMPLATES                           │
│  (server/ai/promptTemplates.js)                             │
└─────────────────────────────────────────────────────────────┘
         │
         ├─── businessQuery() - Multi-language Q&A
         ├─── autoEntry() - Parse natural language
         ├─── ocrValidation() - Extract challan data
         ├─── monthlyInsights() - Generate insights
         └─── anomalyDetection() - Detect issues
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│                     DATABASE                                │
│  (PostgreSQL - bhagwati_creation)                           │
└─────────────────────────────────────────────────────────────┘
         │
         ├─── companies (company data)
         ├─── spool_sizes (size catalog)
         ├─── deliveries (delivery records)
         ├─── ai_logs (AI interaction logs)
         ├─── ai_config (AI settings)
         ├─── ocr_logs (OCR processing logs)
         └─── ai_insights_cache (cached insights)
```

## Data Flow

### 1. AI Chat Query Flow

```
User types question
      │
      ▼
AIAssistant.jsx
      │
      ├─── POST /api/ai/chat
      │    { query: "How many deliveries?" }
      │
      ▼
aiController.chatQuery()
      │
      ├─── detectAndPerformAction()
      │    └─── Check if action (add/update/delete)
      │
      ├─── buildContextForQuery()
      │    └─── Fetch from database:
      │         • Top 10 companies
      │         • Top 10 spool sizes
      │         • Top 10 completed deliveries
      │         • Pending deliveries
      │         • Monthly statistics
      │
      ├─── promptTemplates.businessQuery()
      │    └─── Build prompt with context
      │
      ▼
llmProvider.generateCompletion()
      │
      ├─── Send to Ollama API
      │    POST http://localhost:11434/api/generate
      │    {
      │      model: "llama3.2",
      │      prompt: "...",
      │      options: { temperature: 0.7 }
      │    }
      │
      ▼
Ollama (llama3.2 model)
      │
      ├─── Process prompt
      ├─── Analyze context
      └─── Generate response
      │
      ▼
Return to frontend
      │
      └─── Display in chat widget
```

### 2. Add Delivery via AI Flow

```
User types: "add delivery 72x23 quantity 500"
      │
      ▼
AIAssistant.jsx
      │
      ├─── POST /api/ai/chat
      │
      ▼
aiController.chatQuery()
      │
      ├─── detectAndPerformAction()
      │    └─── Detects "add delivery" keyword
      │
      ▼
handleAddDelivery()
      │
      ├─── parseDeliveryCommand() (Direct parser)
      │    └─── Extract: size=72x23, quantity=500
      │
      ├─── If parsing fails, use AI:
      │    └─── llmProvider.generateCompletion()
      │         └─── promptTemplates.autoEntry()
      │
      ├─── Normalize size format (72x23)
      │
      ├─── Query database for matching spool_size:
      │    SELECT * FROM spool_sizes
      │    WHERE REPLACE(LOWER(size_label), ' ', '') = '72x23'
      │
      ├─── Calculate total_amount:
      │    total = quantity × unit_price
      │
      ├─── Generate challan_number:
      │    BC20260001, BC20260002, etc.
      │
      ├─── INSERT INTO deliveries
      │    (company_id, spool_size_id, challan_number,
      │     quantity, unit_price, total_amount, ...)
      │
      ▼
Return success message
      │
      └─── Display in chat with details
```

### 3. OCR Processing Flow

```
User uploads challan image
      │
      ▼
OCRUpload.jsx
      │
      ├─── POST /api/ai/ocr
      │    FormData: { image: File }
      │
      ▼
ai.routes.js (multer middleware)
      │
      ├─── Save to: uploads/ocr/challan-{timestamp}.jpg
      │
      ▼
ocrService.processChallanImage()
      │
      ├─── extractText() using Tesseract.js
      │    └─── Tesseract.recognize(imagePath, 'eng')
      │         └─── Returns: { text, confidence }
      │
      ├─── parseChallanData() using AI
      │    └─── promptTemplates.ocrValidation()
      │         └─── llmProvider.generateCompletion()
      │              └─── Extract JSON:
      │                   {
      │                     challanNumber,
      │                     companyName,
      │                     spoolSize,
      │                     quantity,
      │                     date,
      │                     totalAmount
      │                   }
      │
      ├─── validateChallanData()
      │    └─── Clean and validate extracted data
      │
      ▼
Return to frontend
      │
      └─── Auto-fill DeliveryModal form
```

## Component Responsibilities

### Frontend Components

**AIAssistant.jsx**
- Floating chat widget (bottom-right)
- Message history management
- Suggested questions
- Copy to clipboard
- Error handling

**AIInsights.jsx**
- Display monthly insights
- Show anomalies
- Business suggestions
- Refresh insights

**OCRUpload.jsx**
- Image upload interface
- Preview uploaded image
- Show extraction progress
- Display extracted data

**DeliveryModal.jsx**
- Integrated OCR upload
- Auto-fill form from OCR
- Manual editing allowed
- Form validation

### Backend Services

**llmProvider.js**
- Modular AI provider interface
- Support multiple providers (Ollama, Groq, HuggingFace, OpenRouter)
- Connection testing
- Error handling with fallback

**aiController.js**
- Handle all AI endpoints
- Action detection (add/update/delete)
- Context building from database
- Direct parsing fallback
- Logging AI interactions

**promptTemplates.js**
- Multi-language prompt templates
- Context injection
- Guardrails and safety
- JSON extraction patterns

**ocrService.js**
- Tesseract.js integration
- Text extraction from images
- AI-powered data parsing
- Data validation and cleaning

**insightGenerator.js**
- Monthly insights generation
- Anomaly detection
- Business suggestions
- Trend analysis

## Database Schema

### ai_logs
```sql
id              SERIAL PRIMARY KEY
user_id         INTEGER (FK to users)
interaction_type VARCHAR(50)  -- 'chat_query', 'action_performed', etc.
input_text      TEXT          -- User's input
output_text     TEXT          -- AI's response
provider        VARCHAR(50)   -- 'ollama', 'groq', etc.
model           VARCHAR(100)  -- 'llama3.2', etc.
tokens_used     INTEGER
response_time_ms INTEGER
created_at      TIMESTAMP
```

### ai_config
```sql
id              SERIAL PRIMARY KEY
config_key      VARCHAR(100) UNIQUE  -- 'provider', 'model', 'enabled', etc.
config_value    TEXT                 -- Configuration value
description     TEXT
updated_by      INTEGER (FK to users)
updated_at      TIMESTAMP
```

### ocr_logs
```sql
id              SERIAL PRIMARY KEY
user_id         INTEGER (FK to users)
file_path       VARCHAR(500)
extracted_text  TEXT
parsed_data     JSONB
confidence      DECIMAL(5,2)
success         BOOLEAN
error_message   TEXT
created_at      TIMESTAMP
```

### ai_insights_cache
```sql
id              SERIAL PRIMARY KEY
cache_key       VARCHAR(200) UNIQUE
insight_type    VARCHAR(50)
insight_data    JSONB
expires_at      TIMESTAMP
created_at      TIMESTAMP
```

## Configuration

### Environment Variables (.env)
```env
AI_PROVIDER=ollama              # AI provider to use
AI_MODEL=llama3.2               # Model name
AI_BASE_URL=http://localhost:11434  # Ollama API URL
AI_API_KEY=                     # API key (not needed for Ollama)
AI_ENABLED=true                 # Enable/disable AI features
AI_MAX_TOKENS=1000              # Max tokens per request
AI_TEMPERATURE=0.7              # AI temperature (0-1)
```

### Supported Providers

**Ollama (Default)**
- Local, free, private
- No API key needed
- Models: llama3.2, mistral, phi3
- URL: http://localhost:11434

**Groq**
- Cloud, free tier
- Fast inference
- Models: llama-3.1-8b-instant
- Requires API key

**HuggingFace**
- Cloud, free tier
- Many models available
- Models: mistralai/Mistral-7B-Instruct-v0.2
- Requires API key

**OpenRouter**
- Cloud, free models
- Multiple providers
- Models: meta-llama/llama-3.2-3b-instruct:free
- Requires API key

## Security Features

### Authentication & Authorization
- All AI endpoints require authentication
- Admin-only endpoints for configuration
- JWT token validation

### Input Validation
- Query length limits
- File type validation (JPEG, PNG, PDF)
- File size limits (5MB)
- SQL injection prevention

### Rate Limiting
- 100 requests per 15 minutes per IP
- Prevents abuse and overload

### Data Sanitization
- Remove sensitive fields from context
- Limit context size (2000 chars)
- Clean user inputs

### Error Handling
- Graceful fallbacks
- User-friendly error messages
- Detailed logging for debugging

## Performance Optimization

### Caching
- AI insights cached for 1 hour
- Reduces redundant AI calls
- Faster response times

### Context Limiting
- Top 10 items only (not all data)
- Truncate long text
- Optimize prompt size

### Direct Parsing
- Parse simple commands without AI
- Faster for common patterns
- Fallback to AI if needed

### Connection Pooling
- Database connection pool
- Reuse connections
- Reduce overhead

## Multi-Language Support

### Supported Languages
- English (native)
- Hindi (transliteration)
- Gujarati (transliteration)
- Mixed languages

### Common Words Mapping
```
English     Hindi       Gujarati
-------     -----       --------
how many    kitne       ketla
show        batao       batav
highest     sabse zyada vadhare
total       kul         total
pending     baaki       baaki
completed   thaya       thayo
today       aaj         aaje
company     company     mate/na/nu
```

### Prompt Engineering
- Multi-language instructions in prompts
- Word mapping examples
- Context-aware responses
- English output (user understands)

## Error Handling

### AI Service Errors
- Connection timeout → Retry with fallback
- Model not found → Use direct parser
- Invalid response → Return error message

### Database Errors
- Connection failed → Show error
- Query timeout → Retry
- Constraint violation → User-friendly message

### OCR Errors
- Image too large → Compress
- Text extraction failed → Manual entry
- Parsing failed → Show raw text

### User Errors
- Invalid input → Validation message
- Missing data → Prompt for details
- Size not found → List available sizes

## Monitoring & Logging

### AI Logs
- All interactions logged to ai_logs table
- Track: user, type, input, output, provider, model
- Performance metrics: tokens, response time

### OCR Logs
- All OCR attempts logged to ocr_logs table
- Track: user, file, extracted text, parsed data, confidence
- Success/failure tracking

### Error Logs
- Console logging in development
- File logging in production
- Error tracking and debugging

## Testing

### Manual Testing
1. AI Chat: Ask questions, verify answers
2. Add Delivery: Test natural language parsing
3. OCR: Upload images, verify extraction
4. Multi-language: Test English, Hindi, Gujarati

### Automated Testing
- Unit tests for parsers
- Integration tests for API endpoints
- E2E tests for user flows

### Performance Testing
- Response time monitoring
- Load testing
- Memory usage tracking

## Deployment

### Development
```bash
# Start Ollama
ollama serve

# Start backend
npm run server

# Start frontend
npm run dev
```

### Production
```bash
# Build frontend
cd client && npm run build

# Start backend (serves frontend)
npm start
```

### Docker (Optional)
```dockerfile
# Ollama in separate container
# Backend + Frontend in app container
# PostgreSQL in database container
```

## Future Enhancements

### Planned Features
- [ ] Voice input/output
- [ ] Batch OCR processing
- [ ] Advanced analytics
- [ ] Predictive forecasting
- [ ] Multi-user chat
- [ ] Export AI reports to PDF
- [ ] Email notifications with AI insights
- [ ] WhatsApp integration

### Potential Improvements
- [ ] Fine-tune model on business data
- [ ] Add more languages
- [ ] Improve OCR accuracy
- [ ] Real-time insights
- [ ] Mobile app integration

---

## Quick Reference

**Start Ollama:** `ollama serve`
**Test AI:** `ollama run llama3.2 "hello"`
**Start Backend:** `npm run server`
**Verify Setup:** `verify-ai-setup.bat`

**Documentation:**
- AI_QUICKSTART.md - Quick setup
- RESTART_AND_TEST_AI.md - Complete guide
- AI_FINAL_SETUP_SUMMARY.md - Full summary
- AI_SETUP_CHECKLIST.txt - Step-by-step checklist

