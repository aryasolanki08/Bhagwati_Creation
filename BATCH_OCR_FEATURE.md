# Batch OCR Feature - Multiple Deliveries from One Image

## Overview

The batch OCR feature allows you to upload a single image containing multiple delivery entries and automatically extract and create all of them at once. This is perfect for:
- Daily delivery sheets with multiple companies
- Batch challans with multiple sizes for one company
- Summary sheets with multiple entries

---

## How It Works

### Step 1: Upload Image with Multiple Deliveries

Upload an image containing multiple delivery entries. For example:

```
Company: Romy Lace
Size: 72 x 23, Qty: 1050
Size: 29 x 45, Qty: 500

Company: ABC Ltd
Size: 72 x 23, Qty: 800
Date: 02/17/2026
```

### Step 2: AI Extracts All Deliveries

The AI will:
1. Detect that there are multiple deliveries
2. Extract each delivery separately
3. Parse company name, size, quantity, date for each
4. Return all deliveries as an array

### Step 3: Batch Modal Opens

Instead of the regular form, a batch delivery modal opens showing:
- All extracted deliveries in a list
- Auto-matched companies and sizes (with green checkmark)
- Warnings for entries that need review (yellow warning)
- Edit, delete, and review options for each entry

### Step 4: Review and Edit

For each delivery, you can:
- ✅ See if it was auto-matched (green background)
- ⚠️ See if it needs review (yellow background)
- ✏️ Edit any field (company, size, quantity, date)
- 🗑️ Remove entries you don't want to create
- 💰 See calculated total amount for each

### Step 5: Create All at Once

Click "Create X Deliveries" to:
- Create all valid deliveries in one batch
- Skip any with errors (with confirmation)
- Update dashboard and delivery list
- Show success message with count

---

## Features

### Auto-Matching

**Company Matching (3 levels):**
1. Exact match: "Romy Lace" = "Romy Lace"
2. Partial match: "Romy" matches "Romy Lace"
3. Fuzzy match: "Romy Lce" matches "Romy Lace"

**Size Matching (2 levels):**
1. Exact match: "72x23" = "72 x 23"
2. Pattern match: "72*23" = "72 x 23"

### Smart Detection

The AI can detect:
- Multiple companies in one image
- Multiple sizes for same company
- Mixed formats (some with dates, some without)
- Different quantity formats (1050, 1,050, "1050 pcs")

### Error Handling

- Shows which deliveries couldn't be matched
- Allows manual selection from dropdowns
- Can remove problematic entries
- Validates before creating

### Batch Operations

- Edit multiple deliveries before creating
- Delete unwanted entries
- See total count and amount
- Create all valid ones at once

---

## Example Use Cases

### Use Case 1: Daily Delivery Sheet

**Image Content:**
```
Date: 02/17/2026

Romy Lace - 72x23 - 1050
Romy Lace - 29x45 - 500
ABC Ltd - 72x23 - 800
XYZ Industries - 72x23 - 1200
```

**Result:**
- 4 deliveries extracted
- All auto-matched (if companies exist)
- Same date applied to all
- Create all with one click

### Use Case 2: Company-Specific Sheet

**Image Content:**
```
Company: Romy Lace
Date: 02/17/2026

Size: 72 x 23, Qty: 1050
Size: 29 x 45, Qty: 500
Size: 72 x 23, Qty: 300
```

**Result:**
- 3 deliveries for Romy Lace
- All with same date
- Different sizes and quantities
- Auto-matched and ready to create

### Use Case 3: Mixed Format

**Image Content:**
```
Romy Lace
72x23 - 1050 pcs
29x45 - 500 units

ABC Ltd - 72x23 - 800
Date: 02/17/2026
```

**Result:**
- 3 deliveries extracted
- 2 for Romy Lace (no date)
- 1 for ABC Ltd (with date)
- All auto-matched

---

## User Interface

### Batch Modal Layout

```
┌─────────────────────────────────────────────────────┐
│ Batch Add Deliveries                          [X]   │
│ 4 deliveries extracted • 3 auto-matched            │
├─────────────────────────────────────────────────────┤
│                                                     │
│ ┌─────────────────────────────────────────────┐   │
│ │ #1  ✓ Auto-matched              [Edit] [X]  │   │
│ │ Company: Romy Lace                          │   │
│ │ Size: 72 x 23    Qty: 1050    Date: Today  │   │
│ │ Unit Price: ₹5   Total: ₹5,250              │   │
│ └─────────────────────────────────────────────┘   │
│                                                     │
│ ┌─────────────────────────────────────────────┐   │
│ │ #2  ⚠️ Needs review              [Edit] [X]  │   │
│ │ Company: [Select manually]                  │   │
│ │ Size: 29 x 45    Qty: 500     Date: Today  │   │
│ └─────────────────────────────────────────────┘   │
│                                                     │
├─────────────────────────────────────────────────────┤
│ 3 of 4 ready to create          [Cancel] [Create] │
└─────────────────────────────────────────────────────┘
```

### Color Coding

- **Green background**: Auto-matched successfully
- **Yellow background**: Needs review or manual selection
- **Red text**: Error or not found

### Actions

- **Edit button**: Switch to edit mode for that delivery
- **Delete button**: Remove from batch
- **Save button**: Save edits (appears when editing)

---

## Technical Details

### Backend Changes

**1. Updated Prompt Template** (`server/ai/promptTemplates.js`)
- Now extracts multiple deliveries
- Returns array format: `{deliveries: [...]}`
- Handles mixed formats and layouts

**2. Updated OCR Service** (`server/ai/ocrService.js`)
- Detects single vs multiple deliveries
- Returns `isMultiple` flag
- Validates each delivery separately

**3. Updated OCR Route** (`server/routes/ai.routes.js`)
- Returns array of deliveries
- Includes count and isMultiple flag
- Cleans data for each delivery

### Frontend Changes

**1. New Component** (`client/src/components/BatchDeliveryModal.jsx`)
- Displays all deliveries in a list
- Auto-matches companies and sizes
- Allows editing and deletion
- Batch creates all valid deliveries

**2. Updated OCRUpload** (`client/src/components/OCRUpload.jsx`)
- Handles multiple deliveries display
- Shows count in success message
- Passes isMultiple flag to parent

**3. Updated DeliveryModal** (`client/src/components/DeliveryModal.jsx`)
- Detects multiple deliveries
- Opens batch modal instead of form
- Closes both modals after batch create

---

## API Response Format

### Single Delivery (Backward Compatible)
```json
{
  "success": true,
  "data": [
    {
      "companyName": "Romy Lace",
      "spoolSize": "72x23",
      "quantity": 1050,
      "date": "2026-02-17"
    }
  ],
  "isMultiple": false,
  "count": 1,
  "rawText": "...",
  "confidence": 85.5
}
```

### Multiple Deliveries
```json
{
  "success": true,
  "data": [
    {
      "companyName": "Romy Lace",
      "spoolSize": "72x23",
      "quantity": 1050,
      "date": null
    },
    {
      "companyName": "Romy Lace",
      "spoolSize": "29x45",
      "quantity": 500,
      "date": null
    },
    {
      "companyName": "ABC Ltd",
      "spoolSize": "72x23",
      "quantity": 800,
      "date": "2026-02-17"
    }
  ],
  "isMultiple": true,
  "count": 3,
  "rawText": "...",
  "confidence": 82.3
}
```

---

## Testing

### Test Case 1: Two Companies
**Image:**
```
Romy Lace - 72x23 - 1050
ABC Ltd - 72x23 - 800
```

**Expected:**
- 2 deliveries extracted
- Both auto-matched
- Ready to create

### Test Case 2: Same Company, Multiple Sizes
**Image:**
```
Company: Romy Lace
72x23 - 1050
29x45 - 500
```

**Expected:**
- 2 deliveries extracted
- Same company for both
- Different sizes matched
- Ready to create

### Test Case 3: Mixed with Errors
**Image:**
```
Romy Lace - 72x23 - 1050
Unknown Company - 72x23 - 500
ABC Ltd - 99x99 - 800
```

**Expected:**
- 3 deliveries extracted
- 1 auto-matched (Romy Lace)
- 1 company not found (Unknown Company)
- 1 size not found (99x99)
- Can edit and fix before creating

---

## Benefits

### Time Saving
- Upload once, create multiple deliveries
- No need to fill form multiple times
- Auto-matching reduces manual work

### Accuracy
- AI extracts all data at once
- Visual review before creating
- Edit any errors before submission

### Flexibility
- Works with any format
- Handles mixed companies
- Can remove unwanted entries

### Efficiency
- Batch creation is faster
- One database transaction
- Immediate dashboard update

---

## Tips for Best Results

### Image Format

**Good:**
- Clear layout with company names
- Sizes and quantities clearly labeled
- One entry per line
- Consistent formatting

**Example:**
```
Company: Romy Lace
Size: 72x23, Qty: 1050
Size: 29x45, Qty: 500

Company: ABC Ltd
Size: 72x23, Qty: 800
```

### Common Patterns

The AI understands:
- "Company: Name" or just "Name"
- "Size: 72x23" or "72x23" or "72 x 23"
- "Qty: 1050" or "Quantity: 1050" or "1050 pcs"
- "Date: 02/17/2026" or "17/02/2026"

### Multiple Formats

Works with:
- Tabular format
- List format
- Mixed format
- Handwritten (with good OCR)

---

## Limitations

### Current Limitations

1. **OCR Accuracy**: Handwritten text may need review
2. **Company Names**: Must exist in database
3. **Sizes**: Must be configured for that company
4. **Max Entries**: Recommended max 20 deliveries per image

### Workarounds

1. **Poor OCR**: Use "Show Raw Text" to debug
2. **Company Not Found**: Add company first, then retry
3. **Size Not Found**: Add size first, or select manually
4. **Too Many Entries**: Split into multiple images

---

## Future Enhancements

Possible improvements:
- [ ] Support for tables (rows and columns)
- [ ] Auto-create missing companies
- [ ] Auto-create missing sizes
- [ ] Batch edit (change all dates at once)
- [ ] Import from Excel/CSV
- [ ] Export batch to PDF
- [ ] Save batch as template

---

## Summary

**What's New:**
- ✅ Extract multiple deliveries from one image
- ✅ Auto-match all companies and sizes
- ✅ Review and edit before creating
- ✅ Batch create all at once
- ✅ Error handling and validation

**How to Use:**
1. Upload image with multiple deliveries
2. Review extracted data in batch modal
3. Edit any errors
4. Click "Create X Deliveries"
5. Done!

**Result:**
- Save time on data entry
- Reduce errors
- Handle daily sheets easily
- Create multiple deliveries in seconds

---

**The batch OCR feature makes bulk data entry fast and accurate! 🚀**
