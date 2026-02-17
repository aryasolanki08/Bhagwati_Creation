# How to Use OCR to Add Deliveries

## What is OCR?

OCR (Optical Character Recognition) lets you upload a photo of a challan/invoice and automatically extract the delivery details. No manual typing needed!

## Step-by-Step Guide

### Step 1: Go to Add Delivery

1. Click on "Deliveries" in the sidebar
2. Click the "Add Delivery" button
3. The delivery form modal will open

### Step 2: Enable OCR Upload

1. Look for "Quick Add with Image" section at the top
2. Click "Show OCR Upload"
3. You'll see an upload area

### Step 3: Upload Challan Image

1. Click "Choose File" or drag and drop
2. Select a photo of your challan/invoice
3. Supported formats: JPEG, PNG, PDF
4. Max size: 5MB

### Step 4: Wait for Processing

1. Image will upload (shows preview)
2. AI will extract text from image (takes 5-10 seconds)
3. You'll see "Data Extracted Successfully" message

### Step 5: Review Auto-Filled Data

The form will automatically fill in:
- ✅ Company Name (if found)
- ✅ Spool Size (if found)
- ✅ Quantity
- ✅ Date
- ✅ Amount

### Step 6: Verify and Edit

1. Check all fields are correct
2. Edit any incorrect data
3. Fill in missing fields manually
4. Select company and size from dropdowns

### Step 7: Submit

1. Click "Create Delivery"
2. Done! Delivery is added to database

## Tips for Best Results

### Good Challan Photos

✅ Clear, well-lit photo
✅ Text is readable
✅ No blur or shadows
✅ Straight angle (not tilted)
✅ High resolution

### What OCR Can Extract

- Company/Customer name
- Spool size (e.g., 72 x 23)
- Quantity (numbers)
- Date
- Amount/Total (₹)
- Challan/Invoice number

### Common Issues

**Issue: "Failed to extract data"**
- Photo is too blurry
- Text is too small
- Poor lighting
- Solution: Take a clearer photo

**Issue: Wrong data extracted**
- Handwriting is hard to read
- Numbers are unclear
- Solution: Manually correct the fields

**Issue: Company not found**
- Company name doesn't match database
- Solution: Select correct company from dropdown

**Issue: Size not found**
- Size format doesn't match (e.g., "72*23" vs "72x23")
- Solution: Select correct size from dropdown

## Example Workflow

### Scenario: You have a physical challan

1. Take photo with phone
2. Transfer to computer OR use phone browser
3. Go to Add Delivery
4. Show OCR Upload
5. Upload photo
6. Wait 10 seconds
7. Review extracted data:
   - Company: Romy Lace ✓
   - Size: 72 x 23 ✓
   - Quantity: 500 ✓
   - Date: 2026-02-14 ✓
8. Verify company dropdown shows "Romy Lace"
9. Verify size dropdown shows "72 x 23"
10. Click "Create Delivery"
11. Done!

## Alternative: Use AI Chat

If OCR doesn't work well, you can also use AI chat:

```
"add delivery 72x23 romy lace 500 units date 02/14/26"
```

This is faster for simple entries!

## When to Use OCR vs Manual vs AI Chat

### Use OCR When:
- ✅ You have a physical challan/invoice
- ✅ Challan has all details printed clearly
- ✅ You want to keep image as attachment
- ✅ Multiple fields need to be filled

### Use Manual Entry When:
- ✅ Simple, quick entry
- ✅ You know all details
- ✅ No challan image available

### Use AI Chat When:
- ✅ Very quick entry needed
- ✅ You can type faster than clicking
- ✅ Natural language is easier
- ✅ You're already in chat

## Troubleshooting

### OCR Not Working?

1. **Check backend is running**
   ```bash
   npm run server
   ```

2. **Check uploads/ocr directory exists**
   ```bash
   mkdir uploads\ocr
   ```

3. **Check Tesseract is installed** (for OCR)
   - Windows: Download from https://github.com/UB-Mannheim/tesseract/wiki
   - Or use online OCR (no installation needed)

4. **Check AI provider is configured**
   - Ollama running: `ollama ps`
   - Or Groq API key in .env

### Slow OCR Processing?

- Normal: 5-10 seconds for first image
- Large images take longer
- Compress image before uploading
- Use JPEG instead of PNG

### Inaccurate Extraction?

- Take clearer photo
- Ensure good lighting
- Use printed challans (not handwritten)
- Manually correct extracted data

## Advanced Tips

### Batch Processing

For multiple challans:
1. Upload first challan
2. Review and submit
3. Modal closes
4. Click "Add Delivery" again
5. Upload next challan
6. Repeat

### Save Time

1. Use OCR for complex entries (many fields)
2. Use AI chat for simple entries
3. Use manual for very quick entries

### Quality Control

Always review OCR extracted data:
- ✓ Company name matches
- ✓ Size is correct
- ✓ Quantity is accurate
- ✓ Date is right
- ✓ Amount calculated correctly

## FAQ

**Q: Does OCR work offline?**
A: Yes, if using Ollama. No if using Groq/cloud AI.

**Q: Can I upload multiple images?**
A: Not yet. Upload one at a time.

**Q: What if OCR extracts wrong company?**
A: Just select the correct company from dropdown.

**Q: Can I use OCR on mobile?**
A: Yes! Take photo and upload directly.

**Q: Is the image saved?**
A: Yes, as attachment to the delivery record.

**Q: Can I see the original image later?**
A: Yes, in delivery details (if implemented).

**Q: Does OCR work with handwritten challans?**
A: Poorly. Works best with printed text.

**Q: What languages does OCR support?**
A: English, Hindi, Gujarati (if text is clear).

## Summary

OCR makes adding deliveries super fast:
1. Upload challan image
2. AI extracts all details
3. Review and submit
4. Done in 30 seconds!

Much faster than manual typing! 🚀

---

**Need help? Check if:**
- Backend server is running
- uploads/ocr directory exists
- AI provider (Ollama) is running
- Image is clear and readable
