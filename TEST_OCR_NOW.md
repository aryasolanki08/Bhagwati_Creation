# Test OCR Feature Now

## Quick Test Steps

### 1. Restart Backend Server
```bash
# Stop server (Ctrl+C)
npm run server
```

### 2. Open Your App
Go to: http://localhost:5173

### 3. Test OCR

1. **Go to Deliveries Page**
   - Click "Deliveries" in sidebar

2. **Click "Add Delivery"**
   - Modal opens

3. **Click "Show OCR Upload"**
   - OCR section expands

4. **Upload Your Challan Image**
   - Click "Choose File"
   - Select the image you showed me (with "Romy Lace", "72 x 23", "1050")

5. **Wait for Processing** (6-12 seconds)
   - Image uploads
   - OCR extracts text
   - AI parses data
   - Form auto-fills

6. **Check Results**
   - ✅ Green box shows "Data Extracted Successfully"
   - ✅ Shows: Company, Size, Quantity, Date
   - ✅ Click "Show Raw Text" to see what OCR read

7. **Scroll Down**
   - Form fields should be auto-filled:
     - Company dropdown: "Romy Lace" selected
     - Size dropdown: "72 x 23" selected
     - Quantity: 1050
     - Date: 2026-02-17

8. **Review and Submit**
   - Check all fields are correct
   - Correct any errors manually
   - Click "Save Delivery"

---

## What to Look For

### ✅ Success Indicators:

1. **OCR Section:**
   - Green box with checkmark
   - Shows extracted data
   - "Show Raw Text" button appears

2. **Toast Notifications:**
   - "Data extracted successfully!"
   - "Company matched: Romy Lace"
   - "Size matched: 72 x 23"
   - "Form auto-filled! Please review below."

3. **Form Fields:**
   - Company dropdown has "Romy Lace" selected
   - Size dropdown has "72 x 23" selected
   - Quantity field shows "1050"
   - Date field shows "2026-02-17"

4. **Console Logs (F12):**
   ```
   OCR Data Extracted: {companyName: "Romy Lace", spoolSize: "72x23", quantity: 1050, ...}
   Matched Company: Romy Lace 1
   Set Quantity: 1050
   Set Date: 2026-02-17
   Updated Form Data: {companyId: 1, quantity: 1050, ...}
   Waiting for sizes to load for size: 72x23
   Matched Size: 72 x 23 5
   ```

### ⚠️ Warning Indicators:

1. **Company Not Found:**
   - Toast: "Company 'ABC Ltd' not found. Please select manually."
   - Console: "No matching company found for: ABC Ltd"
   - Console: "Available companies: ['Romy Lace', 'Company B', ...]"
   - **Action:** Select company manually from dropdown

2. **Size Not Found:**
   - Toast: "Size '72x23' not found. Please select manually."
   - Console: "No matching size found for: 72x23"
   - Console: "Available sizes: ['29 x 45', '72 x 23', ...]"
   - **Action:** Select size manually from dropdown

3. **OCR Failed:**
   - Toast: "Failed to extract data from image"
   - **Action:** Try again with clearer image or enter manually

---

## Debugging Steps

### If Nothing Happens:

1. **Check Backend is Running:**
   ```bash
   curl http://localhost:5000/api/health
   ```
   Should return: `{"status":"ok",...}`

2. **Check Ollama is Running:**
   ```bash
   ollama ps
   ```
   Should show running models

3. **Check Browser Console (F12):**
   - Look for errors in red
   - Look for "OCR Data Extracted" log

### If Data is Wrong:

1. **Click "Show Raw Text"**
   - See what OCR actually read
   - Compare with image

2. **Check Console Logs:**
   - See what AI parsed
   - See what matching found

3. **Manually Correct:**
   - Just edit the form fields
   - OCR is a helper, not required to be perfect

### If Form Not Auto-Filling:

1. **Scroll Down:**
   - Form fields are below OCR section
   - Might need to scroll

2. **Check Company Exists:**
   - Go to Companies page
   - Verify "Romy Lace" exists
   - Add if missing

3. **Check Size Exists:**
   - Go to Spool Sizes page
   - Verify "72 x 23" exists for "Romy Lace"
   - Add if missing

---

## Test Cases

### Test 1: Perfect Match
**Image:** Clear printed challan with "Romy Lace", "72 x 23", "1050"
**Expected:** All fields auto-fill correctly

### Test 2: Fuzzy Match
**Image:** Handwritten "Romy Lce" (missing 'a')
**Expected:** Still matches "Romy Lace" (fuzzy matching)

### Test 3: Different Format
**Image:** "72x23" (no spaces)
**Expected:** Matches "72 x 23" (flexible matching)

### Test 4: OCR Errors
**Image:** OCR reads "l050" instead of "1050"
**Expected:** AI fixes to "1050"

### Test 5: Not Found
**Image:** "ABC Company" (not in database)
**Expected:** Warning toast, manual selection needed

---

## Quick Commands

### Start Backend:
```bash
npm run server
```

### Check Ollama:
```bash
ollama ps
ollama list
```

### Check Backend:
```bash
curl http://localhost:5000/api/health
curl http://localhost:5000/api/ai/config
```

### View Logs:
- Backend: Check terminal where `npm run server` is running
- Frontend: Press F12, go to Console tab

---

## Expected Behavior

### Timeline:
1. **0s:** Upload image
2. **1-2s:** Image preview shows
3. **3-5s:** "Extracting data..." message
4. **6-8s:** Green box appears with extracted data
5. **8-10s:** Form fields auto-fill
6. **10s:** Toast notifications appear

### Success Flow:
```
Upload Image
    ↓
OCR Extracts Text
    ↓
AI Parses Text
    ↓
Frontend Matches Company (fuzzy)
    ↓
Frontend Matches Size (flexible)
    ↓
Form Auto-Fills
    ↓
User Reviews
    ↓
User Submits
    ↓
Delivery Created!
```

---

## Tips

1. **Use Clear Images:**
   - Good lighting
   - No shadows
   - Straight angle
   - High resolution

2. **Check Raw Text:**
   - Always click "Show Raw Text"
   - See what OCR actually read
   - Helps understand parsing issues

3. **Manual Override:**
   - OCR is a helper, not perfect
   - Always review and correct
   - Manual entry is still available

4. **Console is Your Friend:**
   - Press F12
   - Check Console tab
   - See detailed logs
   - Helps debug issues

---

## Success Checklist

- [ ] Backend server running
- [ ] Ollama running (if using AI parsing)
- [ ] Image uploads successfully
- [ ] Green box shows "Data Extracted Successfully"
- [ ] "Show Raw Text" button appears
- [ ] Form fields auto-fill (scroll down to see)
- [ ] Toast notifications appear
- [ ] Can submit delivery successfully

---

**Ready to test? Upload your challan image and see the magic! ✨**

If anything doesn't work, check the console logs and use "Show Raw Text" to debug!
