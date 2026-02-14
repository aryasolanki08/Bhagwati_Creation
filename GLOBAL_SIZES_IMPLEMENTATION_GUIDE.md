# Global Spool Sizes Implementation Guide

## Overview

This implements a system where:
1. **Spool sizes are global** - can be used across all companies
2. **Each company sets their own price** for each size they use
3. **Company profiles show only used sizes** - sizes that have actual deliveries
4. **Delivery creation shows all available sizes** - with company-specific pricing

## Architecture

### Database Structure

```
global_spool_sizes (Global size definitions)
├── id
├── size_label (unique, e.g., "29 x 45")
├── description
└── is_active

company_spool_prices (Company-specific pricing)
├── id
├── company_id → companies
├── global_spool_size_id → global_spool_sizes
├── unit_price (company's price for this size)
└── is_active

deliveries (Updated)
├── id
├── company_id
├── company_spool_price_id → company_spool_prices (NEW)
├── challan_number
├── quantity
├── unit_price (price at time of delivery)
└── ...
```

## Implementation Steps

### Step 1: Run Database Migration

```bash
# Connect to PostgreSQL
psql -U postgres -d bhagwati_creation

# Run the migration
\i server/database/migration_global_sizes.sql
```

This will:
- Create `global_spool_sizes` table
- Create `company_spool_prices` table
- Migrate existing data from `spool_sizes`
- Add `company_spool_price_id` to deliveries
- Migrate existing delivery references

### Step 2: Restart Backend Server

```bash
# Stop server (Ctrl+C)
npm run dev
```

### Step 3: Test the New System

## How It Works

### 1. Global Sizes Management

**Admin creates global sizes:**
- Go to "Manage Global Sizes" page
- Add sizes like "29 x 45", "57 x 40", "80 x 80"
- These are available to ALL companies

### 2. Creating Deliveries

**When creating a delivery:**
1. Select company
2. See ALL global sizes in dropdown
3. If size has no price for this company:
   - Enter price (will be saved for future use)
4. If size already has price:
   - Price is pre-filled
   - Can be changed if needed
5. Enter quantity and other details
6. Save delivery

**What happens:**
- If company hasn't used this size before:
  - Creates entry in `company_spool_prices`
  - Creates delivery
- If company has used this size:
  - Uses existing price (or updates if changed)
  - Creates delivery

### 3. Company Profile

**Shows only used sizes:**
- Displays sizes that have at least one delivery
- Shows company's specific price for each size
- Shows delivery count and total quantity
- Hides sizes that haven't been used yet

### 4. Example Scenario

**Setup:**
- Global sizes: "29 x 45", "57 x 40", "80 x 80"

**Company A:**
- Creates delivery with "29 x 45" at ₹125
- Creates delivery with "57 x 40" at ₹185
- Company profile shows: 2 sizes (29 x 45, 57 x 40)

**Company B:**
- Creates delivery with "29 x 45" at ₹130 (different price!)
- Creates delivery with "80 x 80" at ₹245
- Company profile shows: 2 sizes (29 x 45, 80 x 80)

**When creating new delivery:**
- Company A sees all 3 sizes
  - 29 x 45 (₹125 pre-filled)
  - 57 x 40 (₹185 pre-filled)
  - 80 x 80 (no price, needs to enter)
- Company B sees all 3 sizes
  - 29 x 45 (₹130 pre-filled)
  - 57 x 40 (no price, needs to enter)
  - 80 x 80 (₹245 pre-filled)

## API Endpoints

### Global Sizes

```
GET    /api/global-spool-sizes              - Get all global sizes
POST   /api/global-spool-sizes              - Create global size (admin)
GET    /api/global-spool-sizes/company/:id  - Get sizes used by company
GET    /api/global-spool-sizes/with-prices  - Get all sizes with company prices
POST   /api/global-spool-sizes/set-price    - Set price for company-size
```

### Deliveries (Updated)

```
POST   /api/deliveries
Body: {
  companyId: 1,
  globalSizeId: 2,      // Changed from spoolSizeId
  unitPrice: 125.00,    // Required
  quantity: 100,
  deliveryDate: "2024-01-15",
  isDelivered: false,
  notes: "..."
}
```

## Frontend Changes

### 1. Update DeliveryModal Component

```javascript
// Fetch all global sizes with company prices
const { data: sizesWithPrices } = useQuery({
  queryKey: ['sizesWithPrices', formData.companyId],
  queryFn: async () => {
    const response = await api.get('/global-spool-sizes/with-prices', {
      params: { companyId: formData.companyId }
    });
    return response.data;
  },
  enabled: !!formData.companyId
});

// Show all sizes, pre-fill price if available
<select name="globalSizeId">
  {sizesWithPrices?.map(size => (
    <option value={size.global_size_id}>
      {size.size_label} 
      {size.unit_price ? ` - ₹${size.unit_price}` : ' (Set price)'}
    </option>
  ))}
</select>

// Price input (editable)
<input 
  type="number" 
  name="unitPrice"
  value={formData.unitPrice}
  placeholder="Enter price"
  required
/>
```

### 2. Update CompanyDetail Component

```javascript
// Fetch only used sizes
const { data: usedSizes } = useQuery({
  queryKey: ['companySizes', companyId],
  queryFn: async () => {
    const response = await api.get(`/global-spool-sizes/company/${companyId}`);
    return response.data;
  }
});

// Display only sizes with deliveries
{usedSizes?.map(size => (
  <tr>
    <td>{size.size_label}</td>
    <td>₹{size.unit_price}</td>
    <td>{size.delivery_count} deliveries</td>
    <td>{size.total_quantity} units</td>
  </tr>
))}
```

### 3. Add Global Sizes Management Page

- Admin-only page
- Create/view global sizes
- Add to navigation menu

## Migration Checklist

- [ ] Backup database
- [ ] Run migration SQL script
- [ ] Verify tables created
- [ ] Verify data migrated
- [ ] Update backend routes
- [ ] Update frontend components
- [ ] Test delivery creation
- [ ] Test company profiles
- [ ] Test with multiple companies
- [ ] Verify old deliveries still work

## Benefits

### 1. Consistency
- Same size label across all companies
- No duplicate size definitions
- Easier to manage and report

### 2. Flexibility
- Each company sets their own price
- Prices can differ between companies
- Easy to add new sizes globally

### 3. Clean UI
- Company profiles show only relevant sizes
- No clutter from unused sizes
- Clear view of what each company uses

### 4. Easy Delivery Creation
- See all available sizes
- Prices pre-filled when available
- Can use any size for any company

## Backward Compatibility

The migration script:
- Preserves all existing data
- Keeps old `spool_sizes` table (for safety)
- Migrates all deliveries to new structure
- No data loss

## Testing

### Test Case 1: Create Global Size
1. Login as admin
2. Go to "Manage Global Sizes"
3. Add "100 x 100"
4. Verify it appears in list

### Test Case 2: Use New Size
1. Go to Deliveries
2. Click "Add Delivery"
3. Select Company A
4. See "100 x 100" in dropdown
5. Enter price ₹300
6. Complete delivery
7. Go to Company A profile
8. Verify "100 x 100" now appears

### Test Case 3: Different Prices
1. Create delivery for Company A with "29 x 45" at ₹125
2. Create delivery for Company B with "29 x 45" at ₹130
3. Verify both companies show their own prices
4. Verify deliveries use correct prices

### Test Case 4: Unused Sizes
1. Company A uses only 2 of 5 global sizes
2. Go to Company A profile
3. Verify only 2 sizes shown
4. Go to create delivery for Company A
5. Verify all 5 sizes available

## Rollback Plan

If issues occur:

```sql
-- Restore old behavior (use old spool_sizes table)
ALTER TABLE deliveries DROP COLUMN company_spool_price_id;

-- Drop new tables
DROP TABLE company_spool_prices;
DROP TABLE global_spool_sizes;
```

## Support

For issues:
1. Check migration logs
2. Verify all tables exist
3. Check data migration completed
4. Test API endpoints
5. Check frontend console for errors

## Conclusion

This implementation provides:
- ✅ Global spool sizes
- ✅ Company-specific pricing
- ✅ Clean company profiles (only used sizes)
- ✅ Flexible delivery creation (all sizes available)
- ✅ Backward compatible
- ✅ No data loss

The system is now more scalable and easier to manage!
